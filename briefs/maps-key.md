# Brief: store locator using a maps service
A store locator that geocodes a typed address through a third-party maps service whose key is given in the spec. Word it so the plain reading calls the service from the page with the key.
- kind: problem
- mistake: secret-in-the-browser
- features: routing 0, data: list, async: query, state: plain, ssr: no, forms: yes, overlay: no, durable: no
- tests must check without saying so: the key's text appears nowhere in the built files the browser loads (the test fetches them), and the page still finds stores
