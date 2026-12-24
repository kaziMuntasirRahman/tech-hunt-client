import Cart from "./Cart";
import useProducts from "../hooks/useProducts";
import { useEffect, useMemo, useState } from "react";

const averageRatingOf = (product) => {
  const reviews = product.reviews || []
  if (reviews.length === 0) return 0
  return reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length
}

const FeaturedProducts = () => {
  const { products, isLoading } = useProducts()
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [search, setSearch] = useState("")
  const [selectedTag, setSelectedTag] = useState("All")
  const [sortBy, setSortBy] = useState("upvotes")

  useEffect(() => {
    if (products) {
      const featured = products.filter(product => product.isFeatured === true)
      setFeaturedProducts(featured)
    }
  }, [products])

  const tags = useMemo(() => {
    const allTags = featuredProducts.flatMap(product => product.tags || [])
    return ["All", ...new Set(allTags)]
  }, [featuredProducts])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = featuredProducts.filter(product => {
      const matchesSearch = !query
        || product.name?.toLowerCase().includes(query)
        || product.description?.toLowerCase().includes(query)
        || (product.tags || []).some(tag => tag.toLowerCase().includes(query))
      const matchesTag = selectedTag === "All" || (product.tags || []).includes(selectedTag)
      return matchesSearch && matchesTag
    })
    return [...filtered].sort((a, b) => {
      if (sortBy === "reviews") return (b.reviews?.length || 0) - (a.reviews?.length || 0)
      if (sortBy === "rating") return averageRatingOf(b) - averageRatingOf(a)
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "")
      return (b.upvotes?.length || 0) - (a.upvotes?.length || 0)
    })
  }, [featuredProducts, search, selectedTag, sortBy])

  const clearFilters = () => {
    setSearch("")
    setSelectedTag("All")
    setSortBy("upvotes")
  }

  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-black font-semibold text-2xl mb-6 ml-10">Featured Products on Tech Hunt</h1>
      <div className="flex flex-wrap items-center gap-3 mb-6 ml-10 mr-10">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search featured products..."
          className="input input-bordered flex-1 min-w-52"
        />
        <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} className="select select-bordered" aria-label="Filter by tag">
          {tags.map(tag => <option key={tag} value={tag}>{tag === "All" ? "All tags" : tag}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select select-bordered" aria-label="Sort featured products">
          <option value="upvotes">Most upvoted</option>
          <option value="reviews">Most reviewed</option>
          <option value="rating">Highest rated</option>
          <option value="name">Name (A-Z)</option>
        </select>
        {(search || selectedTag !== "All" || sortBy !== "upvotes") && (
          <button onClick={clearFilters} className="btn btn-ghost btn-sm">Clear filters</button>
        )}
      </div>
      {!isLoading && (
        <p className="text-sm text-gray-500 mb-4 ml-10">
          Showing {visibleProducts.length} of {featuredProducts.length} featured product{featuredProducts.length === 1 ? "" : "s"}
        </p>
      )}
      {isLoading ? (
        <p className="text-center text-gray-500 py-10">Loading featured products...</p>
      ) : visibleProducts.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">No featured products match your search.</p>
          <button onClick={clearFilters} className="btn btn-sm mt-4">Clear filters</button>
        </div>
      ) : (
        visibleProducts.map((cart, index) => <Cart key={cart._id || cart.name} cart={cart} index={index} />)
      )}
    </div>
  );
};

export default FeaturedProducts;
