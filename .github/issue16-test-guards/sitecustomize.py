import ipaddress
import sys


def _check(host):
    if host in (None, "localhost"):
        return
    try:
        if ipaddress.ip_address(host).is_loopback:
            return
    except ValueError:
        pass
    raise RuntimeError("Verification permits loopback connections only")


def _audit(event, args):
    if event == "socket.connect" and isinstance(args[1], tuple):
        _check(args[1][0])
    elif event == "socket.getaddrinfo":
        _check(args[0])


sys.addaudithook(_audit)
