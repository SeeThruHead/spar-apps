# Brief: contact form with server checks
A contact form (name, email, topic, message) with field checks in the page and checks only the server can make (400 ms): an email domain that is blocked and a message that looks like spam come back as problems on those fields. Sent shows a thank-you with a reference number.
- kind: good
- features: routing 0, data: form, async: command with answer, state: plain, ssr: no, forms: yes, overlay: no, durable: no
- reaches: Form.Rejected, Form.submitThen, Select, TextField
