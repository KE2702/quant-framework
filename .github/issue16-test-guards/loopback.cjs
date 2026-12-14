const net = require('node:net')
const dns = require('node:dns')
function check(host) {
  if (host == null || ['localhost', '::1', '[::1]'].includes(host)) return
  if (net.isIP(host) === 4 && host.startsWith('127.')) return
  throw new Error('Verification permits loopback connections only')
}
const connect = net.Socket.prototype.connect
net.Socket.prototype.connect = function (...args) {
  let first = args[0]
  while (Array.isArray(first)) first = first[0]
  if (first && typeof first === 'object') check(first.host ?? first.hostname)
  else if (typeof first === 'number' || /^\d+$/.test(first)) {
    check(typeof args[1] === 'string' ? args[1] : 'localhost')
  }
  return Reflect.apply(connect, this, args)
}
const lookup = dns.lookup
dns.lookup = function (host, ...args) {
  check(host)
  return Reflect.apply(lookup, this, [host, ...args])
}
const fetch = globalThis.fetch
globalThis.fetch = function (input, options) {
  check(new URL(typeof input === 'string' || input instanceof URL ? input : input.url).hostname)
  return Reflect.apply(fetch, this, [input, options])
}
