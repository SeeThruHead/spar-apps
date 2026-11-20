# Brief: recipe scaler
A recipe with ingredients and a servings control; changing servings scales every amount, with units converted where it reads better (1000 g becomes 1 kg); a shopping list built from chosen recipes sums the same ingredient across recipes.
- kind: good
- features: routing 1, data: lists, async: none, state: plain, ssr: no, forms: yes, overlay: no, durable: yes
- reaches: Store selectors, Store.layerDurable, Reactive.mapBy
