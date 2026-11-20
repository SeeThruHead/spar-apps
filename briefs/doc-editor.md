# Brief: document editor
A document made of sections (heading and body text). Add, edit, reorder and delete sections; Undo and Redo buttons step through every change; an outline in a side panel lists the headings and moves focus to a section when one is chosen. Kept on the device.
- kind: good
- features: routing 0, data: ordered list, async: none, state: plain with history, ssr: no, forms: yes, overlay: no, durable: yes
- reaches: Store.layerDurable, Store.replay or a history store, Handle.focus, Reactive.mapBy
