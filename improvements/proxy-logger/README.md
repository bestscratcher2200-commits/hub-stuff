# Bloxd-ProxyLogger — experimental accessor fix

This partial derivative of [GlitchHunterCoder/Bloxd-ProxyLogger](../../github-repositories/GlitchHunterCoder/Bloxd-ProxyLogger/) at `1cc2f0adbb38c0a31b24d2efd25fafec5ff2521f` retains its [Apache-2.0 license](LICENSE). Upstream is unchanged.

An original-source mock reproduces a non-configurable getter returning `42` while the proxy returns `undefined`: the original incorrectly treats the accessor as a non-writable data property. The variant distinguishes data descriptors and accessors and preserves the required proxy invariants for frozen data and accessors without getters. Run `node --test scripts/test-proxy-logger.cjs` for five focused Node VM mocks.

This is **not a transparent proxy or a full invariant audit**. Repeated access to the same object can return different proxy identities; `Map` methods fail with an incompatible receiver in a mock. Logged operations and interceptors can change program behavior; logs may grow without bound and expose sensitive arguments. Exceptions, unusual descriptors, functions, native objects, host APIs and the Bloxd runtime remain unverified. Use on disposable data, not as an isolation or security boundary.
