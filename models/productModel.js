const mongoose = require("mongoose");
const { default: slugify } = require("slugify");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "A product must have a name"],
      unique: true,
    },
    productSlug: String,
    price: {
      type: Number,
      required: [true, "A product must have a price"],
    },
    priceDiscount: {
      type: Number,
      validate: {
        validator: function (val) {
          return val < this.price;
        },
        message: "Discount price {VALUE} should be below regular price",
      },
    },
    category: {
      type: String,
      required: [true, "A product must have a category"],
    },
    description: {
      type: String,
      required: [true, "A product must have a description"],
      maxLength: [50, "Product description should not exceed 50 characters"],
      trim: true,
    },
    seller: {
      type: String,
      required: [true, "A product must have a seller"],
    },
    postedDate: {
      type: Date,
      default: Date.now,
    },
    premiumProducts: {
      type: Boolean,
      default: false,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

productSchema.virtual("daysPosted").get(function () {
  return Math.floor((Date.now() - this.postedDate) / (1000 * 60 * 60 * 24));
});

productSchema.pre("save", function () {
  this.productSlug = slugify(this.name, { lower: false }).toUpperCase();
});

productSchema.pre(/^find/, function () {
  this.find({ premiumProducts: { $ne: true } });
});

// productSchema.pre("aggregate", function () {
//   this.pipeline().unshift({ $match: { premiumProducts: false } });
// });

productSchema.pre("aggregate", function () {
  this.pipeline().unshift({ $match: { premiumProducts: { $ne: true } } });
});

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
