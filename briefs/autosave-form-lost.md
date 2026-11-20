# Brief: profile form that saves itself
A profile form with five fields that saves to a server (600 ms) a moment after each change, and shows the saved values. Word it so the plain reading puts the server's answer back into the form.
- kind: problem
- mistake: lost-edits-in-a-form
- features: routing 0, data: record, async: debounced command, state: plain, ssr: no, forms: yes, overlay: no, durable: no
- tests must check without saying so: typing in a second field while the first field's save runs keeps both values and both reach the server
