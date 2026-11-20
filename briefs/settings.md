# Brief: settings pages
Settings in nested pages: /settings/profile, /settings/notifications, /settings/security/sessions. A side navigation, a form per page that saves to a server (400 ms), a switch per notification kind, a list of sessions each with a Revoke button and a confirmation. Leaving a page with unsaved changes asks before going.
- kind: good
- features: routing 3, data: records, async: commands with answers, state: plain, ssr: no, forms: yes, overlay: dialog, durable: no
- reaches: Router layouts and outlets, Form.submitThen, Switch, Dialog
