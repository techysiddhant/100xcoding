import type { LabRuntime } from "../content/schema";

const pkg = (name: string) => JSON.stringify({ name, version: "1.0.0", main: "index.js" });

/**
 * Node.js labs run in the browser for Run (Submit uses real Node.js), where `node:` imports
 * don't exist. These hidden files stand in for the ones a fix may need. The learner never
 * sees them and they're never submitted.
 */
const NODE_STAND_INS: Record<string, string> = {
  "/node_modules/node:events/package.json": pkg("node:events"),
  "/node_modules/node:events/index.js": "module.exports = require('events');",
  "/node_modules/node:timers/package.json": pkg("node:timers"),
  "/node_modules/node:timers/index.js": `var soon = function (fn) {
  var args = [].slice.call(arguments, 1), channel = new MessageChannel(), handle = { off: false };
  channel.port1.onmessage = function () { channel.port1.close(); if (!handle.off) fn.apply(null, args); };
  channel.port2.postMessage(0);
  return handle;
};
exports.setTimeout = function () { return setTimeout.apply(null, arguments); };
exports.clearTimeout = function (t) { clearTimeout(t); };
exports.setInterval = function () { return setInterval.apply(null, arguments); };
exports.clearInterval = function (t) { clearInterval(t); };
exports.setImmediate = soon;
exports.clearImmediate = function (handle) { if (handle) handle.off = true; };`,
  "/node_modules/node:timers/promises.js": `var timers = require("./index.js");
var wait = function (start, stop, value, options) {
  return new Promise(function (resolve, reject) {
    var signal = options && options.signal;
    var fail = function () { reject(signal.reason); };
    if (signal && signal.aborted) return fail();
    var t = start(function () { if (signal) signal.removeEventListener("abort", onAbort); resolve(value); });
    var onAbort = function () { stop(t); fail(); };
    if (signal) signal.addEventListener("abort", onAbort, { once: true });
  });
};
exports.setTimeout = function (ms, value, options) {
  return wait(function (done) { return setTimeout(done, ms); }, function (t) { clearTimeout(t); }, value, options);
};
exports.setImmediate = function (value, options) {
  return wait(timers.setImmediate, timers.clearImmediate, value, options);
};
exports.scheduler = {
  wait: function (ms, options) { return exports.setTimeout(ms, undefined, options); },
  yield: function () { return exports.setImmediate(); },
};`,
};

/** Hidden files the browser editor needs for a lab's runtime. */
export function runtimeFiles(runtime: LabRuntime): Record<string, string> {
  return runtime === "node" ? NODE_STAND_INS : {};
}
