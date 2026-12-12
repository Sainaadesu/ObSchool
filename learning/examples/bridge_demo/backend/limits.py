"""Bounded single-process request cap for a loopback teaching service."""
import time
from threading import Lock


class RequestCap:
    def __init__(self, maximum=120, window=60, clock=time.monotonic):
        if type(maximum) is not int or maximum < 1:
            raise ValueError('positive request limit required')
        self.maximum, self.window, self.clock = maximum, window, clock
        self.hits = ()
        self.lock = Lock()

    def allow(self):
        with self.lock:
            now = self.clock()
            recent = tuple(hit for hit in self.hits if now - hit < self.window)
            if len(recent) >= self.maximum:
                return False
            self.hits = recent + (now,)
            return True
