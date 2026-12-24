# Changelog

## 2026-12-24

- Product card: fixed crashes when a product has no upvotes, description, reviews or tags, stopped the upvote request after the login prompt for logged-out users, and added image alt text with lazy loading.
- Featured Products: added a "Highest rated" sort (by average review rating) and a result count showing how many featured products match the current search and filters.

## 2026-12-17

- Products page: added search by name, description and tag, a tag filter, and sorting by upvotes, reviews, rating or name, with loading and empty states and a clear-filters button.
- Products page: fixed crashes and `NaN` ratings when a product has no reviews, tags, upvotes or owner info.
- Trending products: fixed crashes when upvotes, reviews or description are missing, fixed the product link to use an absolute path, added image alt text, and added loading and empty states.
