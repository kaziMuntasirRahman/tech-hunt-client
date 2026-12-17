import { FiTriangle } from "react-icons/fi";
import DisplayRating from "../../components/DisplayRating";
import useProducts from "../../hooks/useProducts";
import { BsDot, BsTags } from "react-icons/bs";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

const averageRatingOf = (product) => {
  const reviews = product.reviews || [];
  if (reviews.length === 0) return 0;
  const total = reviews.reduce((sum, review) => sum + (review.rating || 0), 0);
  return total / reviews.length;
};

const Products = () => {
  const { products, isLoading } = useProducts()
  const [search, setSearch] = useState("")
  const [selectedTag, setSelectedTag] = useState("All")
  const [sortBy, setSortBy] = useState("upvotes")

  const tags = useMemo(() => {
    const allTags = (products || []).flatMap(product => product.tags || [])
    return ["All", ...new Set(allTags)]
  }, [products])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = (products || []).filter(product => {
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
  }, [products, search, selectedTag, sortBy])

  const clearFilters = () => {
    setSearch("")
    setSelectedTag("All")
    setSortBy("upvotes")
  }

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-gray-600 text-4xl text-center">All Products Appear Here.</h1>
      <div className="flex flex-wrap items-center gap-3 my-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="input input-bordered flex-1 min-w-52"
        />
        <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} className="select select-bordered" aria-label="Filter by tag">
          {tags.map(tag => <option key={tag} value={tag}>{tag === "All" ? "All tags" : tag}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select select-bordered" aria-label="Sort products">
          <option value="upvotes">Most upvoted</option>
          <option value="reviews">Most reviewed</option>
          <option value="rating">Highest rated</option>
          <option value="name">Name (A-Z)</option>
        </select>
        {(search || selectedTag !== "All" || sortBy !== "upvotes") && (
          <button onClick={clearFilters} className="btn btn-ghost btn-sm">Clear filters</button>
        )}
      </div>
      {isLoading ? (
        <p className="text-center text-gray-500 py-10">Loading products...</p>
      ) : visibleProducts.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500">No products match your search.</p>
          <button onClick={clearFilters} className="btn btn-sm mt-4">Clear filters</button>
        </div>
      ) : (
        visibleProducts.map((product) =>
          <ProductCart key={product._id || product.name} product={product} />
        )
      )}
    </div>
  );
};

export default Products;

const ProductCart = ({ product }) => {

  const { _id, name, description, reviews = [], upvotes = [], tags = [], productOwner } = product;
  const [averageRating, setAverageRating] = useState(0)

  useEffect(() => {
    setAverageRating(reviews.length > 0 ? averageRatingOf(product).toFixed(1) : 0)
  }, [product, reviews.length])

  return (
    <Link to={`/products/${_id}`} className="flex flex-col gap-3 p-6 border-b border-slate-100 rounded-2xl hover:bg-gray-100 transition-all ease-in-out group">
      <h1 className="text-2xl font-medium mb-4 group-hover:text-amber-700">{name}</h1>
      {productOwner && (
        <div className="flex items-center gap-2.5 mb-2">
          <img className="size-12 rounded-full object-cover" src={productOwner.image} alt={productOwner.name || "Product owner"} />
          <p className="text-lg font-semibold hover:underline cursor-pointer tooltip" data-tip="Product Owner">{productOwner.name}</p>
        </div>
      )}
      <section className="flex items-center justify-between mb-2">
        <div id="tags" className="flex items-center gap-2">
          <BsTags />
          {tags.slice(0, 3).map((tag, index) => (
            <span key={tag} className="flex items-center gap-2">
              {index > 0 && <BsDot />}
              <p className="hover:underline cursor-pointer">{tag}</p>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-6">
          <div className="border border-gray-100 rounded-lg p-1 px-2 flex items-center gap-2">
            <DisplayRating rating={reviews.length > 0 ? Math.round(averageRating) : 0} />
              <p>{`${reviews.length > 0 ? averageRating : 0} (${reviews.length})`}</p>
          </div>
          <div className="border bg-amber-300 border-gray-100 rounded-lg p-1 px-2 flex items-center gap-2">
            <FiTriangle /> <p>{upvotes.length} upvotes</p>
          </div>
        </div>
      </section>
      <h1 className="text-lg font-medium  group-hover:text-amber-700">{name}</h1>
      <p>{description}</p>
    </Link>
  )
}
