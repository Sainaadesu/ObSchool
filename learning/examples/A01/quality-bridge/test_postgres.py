"""Real DB is required: missing DSN FAILS, never silently skips concurrency."""
import os
import unittest

import psycopg

from booking_db import Request, Conflict, UnknownEvent, connect_training, reserve
from lab_scenarios import bad_race, good_race, retry_counter_race, deadlock_race


class PostgreSQL(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.dsn = os.environ.get('A01_TEST_DSN')
        if not cls.dsn:
            raise RuntimeError('A01_TEST_DSN is required; use the isolated qa_cluster.py runner')

    def setUp(self):
        with connect_training(self.dsn) as conn:
            conn.execute('TRUNCATE a01_bridge.receipts, a01_bridge.bad_confirmations, a01_bridge.events, a01_bridge.counter')
            conn.execute("INSERT INTO a01_bridge.events VALUES('school-a','talk',1),('school-a','other',2),('school-a','bad',1),('school-b','talk',1)")
            conn.execute('INSERT INTO a01_bridge.counter VALUES(1,0),(2,0)')

    def request(self, key='key-a', event='talk', quantity=1, user='reader-a', tenant='school-a'):
        return Request(tenant, user, key, event, quantity)

    def snapshot(self):
        with connect_training(self.dsn) as conn:
            remaining = conn.execute("SELECT remaining FROM a01_bridge.events WHERE tenant='school-a' AND event_id='talk'").fetchone()[0]
            receipts = conn.execute("SELECT count(*),count(*) FILTER(WHERE result='confirmed'),count(*) FILTER(WHERE result='pending') FROM a01_bridge.receipts").fetchone()
            return remaining, receipts

    def test_bad_interleaving_really_oversells_despite_nonnegative_remaining(self):
        trace = bad_race(self.dsn)
        self.assertEqual(trace['read_values'], [1, 1])
        self.assertEqual((trace['remaining'], trace['confirmations']), (0, 2))
        self.assertEqual(len(set(trace['backend_pids'])), 2)

    def test_two_real_connections_cannot_oversell(self):
        trace = good_race(self.dsn)
        self.assertEqual(sorted(trace['results']), ['confirmed', 'sold_out'])
        self.assertEqual(len(set(trace['backend_pids'])), 2)
        self.assertEqual(self.snapshot(), (0, (2, 1, 0)))

    def test_same_key_concurrent_replay_then_new_connection_lost_response_retry(self):
        trace = good_race(self.dsn, same_key=True)
        self.assertEqual(trace['results'], ['confirmed', 'confirmed'])
        self.assertEqual(trace['receipts'][0], trace['receipts'][1])
        self.assertEqual(len(set(trace['backend_pids'])), 2)
        # Discard the original response; a later connection must recover its receipt.
        from dataclasses import asdict
        self.assertEqual(asdict(reserve(self.dsn, self.request())), trace['receipts'][0])
        self.assertEqual(self.snapshot(), (0, (1, 1, 0)))

    def test_payload_conflict_scope_and_unknown_event(self):
        first = reserve(self.dsn, self.request())
        for request in (self.request(event='other'), self.request(quantity=2)):
            with self.assertRaises(Conflict):
                reserve(self.dsn, request)
        self.assertEqual(reserve(self.dsn, self.request()), first)
        self.assertEqual(reserve(self.dsn, self.request(user='reader-b')).result, 'sold_out')
        self.assertEqual(reserve(self.dsn, self.request(tenant='school-b')).result, 'confirmed')
        with self.assertRaises(UnknownEvent):
            reserve(self.dsn, self.request(key='missing-key', event='missing'))
        self.assertEqual(self.snapshot(), (0, (3, 2, 0)))

    def test_quantity_boundary_and_sold_out_receipt_remain_stable(self):
        too_many = self.request(key='three', event='other', quantity=3)
        self.assertEqual(reserve(self.dsn, too_many).result, 'sold_out')
        exact = self.request(key='two', event='other', quantity=2)
        self.assertEqual(reserve(self.dsn, exact).result, 'confirmed')
        # The old sold-out decision is the same receipt even though remaining changed.
        replay = reserve(self.dsn, too_many)
        self.assertEqual((replay.result, replay.remaining_at_decision), ('sold_out', 2))

    def test_failure_after_seat_update_rolls_back_seat_and_receipt(self):
        with connect_training(self.dsn) as conn:
            conn.execute("""CREATE FUNCTION a01_bridge.reject_receipt() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN RAISE EXCEPTION 'injected before commit' USING ERRCODE='23514'; END $$""")
            conn.execute('CREATE TRIGGER reject_receipt BEFORE UPDATE ON a01_bridge.receipts FOR EACH ROW EXECUTE FUNCTION a01_bridge.reject_receipt()')
        try:
            with self.assertRaises(psycopg.errors.CheckViolation):
                reserve(self.dsn, self.request())
            self.assertEqual(self.snapshot(), (1, (0, 0, 0)))
        finally:
            with connect_training(self.dsn) as conn:
                conn.execute('DROP TRIGGER reject_receipt ON a01_bridge.receipts')
                conn.execute('DROP FUNCTION a01_bridge.reject_receipt()')
        self.assertEqual(reserve(self.dsn, self.request()).result, 'confirmed')

    def test_real_serialization_failure_repeats_read_and_write(self):
        trace = retry_counter_race(self.dsn)
        self.assertEqual(trace['final_value'], 2)
        self.assertGreaterEqual(len(trace['retries']), 1)
        self.assertTrue(all(code == '40001' for _, code in trace['retries']))
        self.assertIn(1, trace['read_values'])
        self.assertEqual(len(trace['backend_pids']), len(set(trace['backend_pids'])))

    def test_real_deadlock_retries_whole_transaction(self):
        trace = deadlock_race(self.dsn)
        self.assertEqual(trace['final_values'], [2, 2])
        self.assertTrue(any(code == '40P01' for _, code in trace['retries']))
        self.assertEqual(len(trace['backend_pids']), len(set(trace['backend_pids'])))


if __name__ == '__main__':
    unittest.main()
