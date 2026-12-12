from urllib.error import HTTPError, URLError
import json
import socket
from local_http import local_server, open_local


def check(url: str, timeout: float = 1.0) -> str:
    try:
        with open_local(url, timeout=timeout) as response:
            json.loads(response.read().decode("utf-8"))
        return "ok"
    except HTTPError as error:
        code = error.code
        error.close()
        return f"http:{code}"
    except (TimeoutError, socket.timeout):
        return "timeout"
    except URLError as error:
        return "timeout" if isinstance(error.reason, TimeoutError) else "connection"
    except (json.JSONDecodeError, UnicodeDecodeError):
        return "invalid-data"


if __name__ == "__main__":
    with local_server() as base:
        for path, seconds in (("/ok", 1), ("/missing", 1), ("/bad", 1), ("/slow", 0.05)):
            print(f"{path}: {check(base + path, seconds)}")
    # Порт чөлөөлөгдсөн; өөр process түүнийг эзлэх маш бага race боломжтой.
    print(f"closed-server: {check(base, 0.2)}")
