"""Fault-inject the one-off publisher without writing or removing production files."""
from pathlib import Path
import importlib.util
import unittest
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('library_publisher', HERE / 'integrate-library.py')
publisher = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publisher)


class PublisherPreflightTests(unittest.TestCase):
    def test_late_missing_source_never_writes_any_target(self):
        read_text = Path.read_text
        target = publisher.BASE / 'courses/SOC/lessons/SOC-08.md'

        def fault(path, *args, **kwargs):
            if path == target:
                raise FileNotFoundError('injected late source missing')
            return read_text(path, *args, **kwargs)

        with patch.object(Path, 'read_text', fault), \
                patch.object(Path, 'write_bytes', side_effect=AssertionError('bytes written before preflight')), \
                patch.object(Path, 'mkdir', side_effect=AssertionError('directory created before preflight')), \
                patch.object(Path, 'write_text', side_effect=AssertionError('write before complete preflight')) as writes:
            with self.assertRaises(FileNotFoundError):
                publisher.publish()
        self.assertEqual(writes.call_count, 0)

    def test_existing_id_collision_is_rejected_before_source_or_output_writes(self):
        planned_rows = publisher.planned_rows

        def collision(code):
            rows = planned_rows(code)
            return [['C00-01', *rows[0][1:]], *rows[1:]] if code == 'SYS' else rows

        with patch.object(publisher, 'planned_rows', collision), \
                patch.object(Path, 'write_bytes', side_effect=AssertionError('bytes written before ID guard')), \
                patch.object(Path, 'mkdir', side_effect=AssertionError('directory created before ID guard')), \
                patch.object(Path, 'write_text', side_effect=AssertionError('write before ID guard')) as writes:
            with self.assertRaisesRegex(AssertionError, 'collision'):
                publisher.publish()
        self.assertEqual(writes.call_count, 0)

    def test_concurrent_learner_record_change_stops_before_writes(self):
        read_bytes = Path.read_bytes
        target = publisher.VAULT / 'PROGRESS.md'

        def changed(path):
            return b'injected newer learner record' if path == target else read_bytes(path)

        with patch.object(Path, 'read_bytes', changed), \
                patch.object(Path, 'write_bytes', side_effect=AssertionError('bytes written before record guard')), \
                patch.object(Path, 'mkdir', side_effect=AssertionError('directory created before record guard')), \
                patch.object(Path, 'write_text', side_effect=AssertionError('write before record guard')) as writes:
            with self.assertRaisesRegex(AssertionError, 'PROGRESS'):
                publisher.publish()
        self.assertEqual(writes.call_count, 0)


if __name__ == '__main__':
    unittest.main()
