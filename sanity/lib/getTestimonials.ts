import { defineQuery } from "next-sanity";
import type { TESTIMONIALS_QUERY_RESULT } from "@/sanity.types";
import { cachedSanityFetch } from "./cachedFetch";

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
  return cachedSanityFetch<TESTIMONIALS_QUERY_RESULT>({
    query: TESTIMONIALS_QUERY,
    tags: ["testimonial", "projects"],
  });
}

export default getTestimonials;
