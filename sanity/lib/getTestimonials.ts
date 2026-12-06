import { defineQuery } from "next-sanity";
import { sanityFetch } from "./live";

const TESTIMONIALS_QUERY = defineQuery(`
  *[_type == "testimonial" && approved == true] | order(coalesce(featuredOrder, 999) asc, _createdAt desc) {
    _id,
    name,
    role,
    company,
    quote,
    avatar,
    project->{
      _id,
      title,
      slug
    },
    projects[]->{
      _id,
      title,
      slug
    }
  }
`);

async function getTestimonials() {
  const result = await sanityFetch({
    query: TESTIMONIALS_QUERY,
    tags: ["testimonial"],
  });
  return result.data;
}

export default getTestimonials;
