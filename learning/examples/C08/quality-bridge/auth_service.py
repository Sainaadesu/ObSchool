"""Bounded auth flow; persistent registry is consulted on EVERY protected call."""
import secrets
import time

import jwt

from auth_domain import bucket_name, decode_token, encode_token, password_hash, password_matches


class Denied(Exception):
    pass


class Throttled(Exception):
    pass


class AuthService:
    def __init__(self, store, key, clock=time.time):
        if len(key.encode()) < 32:
            raise ValueError('A server-only key of at least 32 bytes is required')
        self.store, self.key, self.clock = store, key, clock
        self.dummy_hash = password_hash(secrets.token_urlsafe(32))

    def login(self, username, password, client_ip):
        now = int(self.clock())
        self.store.reserve_attempt(((bucket_name('account', username), 5),
                                    (bucket_name('ip', client_ip), 20)), now)
        account = self.store.account(username)
        valid = password_matches(password, account['password_hash'] if account else self.dummy_hash)
        if not account or not valid:
            raise Denied('Нэвтрэх мэдээлэл буруу')
        token_id = secrets.token_urlsafe(24)
        token = encode_token(account['id'], self.key, now, token_id)
        self.store.add_session(token_id, account['id'], now + 300)
        return token

    def verified_claims(self, token):
        try:
            claims = decode_token(token, self.key, int(self.clock()))
        except jwt.InvalidTokenError as error:
            raise Denied('Нэвтрэлт шаардлагатай') from error
        if not self.store.principal(claims['jti'], claims['sub'], int(self.clock())):
            raise Denied('Нэвтрэлт шаардлагатай')
        return claims

    def current(self, token):
        return self.verified_claims(token)['sub']

    def logout(self, token):
        self.store.revoke(self.verified_claims(token)['jti'])
