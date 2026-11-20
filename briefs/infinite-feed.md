# Brief: infinite feed
A feed of 500 posts loaded 20 at a time from a server (250 ms): a Load more button and loading as the end of the list comes into view, a count of loaded posts, the end shown as No more posts. Going to a post and back keeps the loaded pages and the scroll position.
- kind: good
- features: routing 1, data: paged list, async: pages, state: plain, ssr: no, forms: no, overlay: no, durable: no
- reaches: Query pages, Router scroll restore, Events for visibility
