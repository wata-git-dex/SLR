// SLR push worker. Deliberately does not cache app, API, authentication or drafts.
importScripts('/push/sw-runtime.js?v=3.0.0');
self.installSLRNotifications({version:'3.0.0',icon:'/slr-original-631039b0cf5b.png'});
