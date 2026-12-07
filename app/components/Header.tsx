"use client";
import { trackCaseStudyPdfDownloaded } from "@/app/lib/analytics";
import { DocumentArrowDownIcon } from "@heroicons/react/24/outline";
import { SocialIcon } from "react-social-icons";
import { motion } from "framer-motion";
import Link from "next/link";
import { GetSocialsResult } from "@/sanity.types";

type HeaderProps = {
  socials: GetSocialsResult;
};

function Header({ socials }: HeaderProps) {
  return (
    <header className="sticky top-0 p-5 flex items-start justify-between max-w-7xl mx-auto z-20 xl:items-center">
      <motion.div
        initial={{ x: -500, opacity: 0, scale: 0.5 }}
        animate={{ x: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 1.5 }}
        style={{ willChange: "transform" }}
        className="flex flex-row items-center"
      >
        {socials.map((social) => (
          <SocialIcon
            title={social.title || "Social profile"}
            aria-label={social.title || "Social profile"}
            key={social._id}
            url={social.url}
            bgColor="transparent"
            fgColor="var(--color-primary)"
          />
        ))}
      </motion.div>

      <motion.div
        initial={{ x: 500, opacity: 0, scale: 0.5 }}
        animate={{ x: 0, opacity: 1, scale: 1 }}
        style={{ willChange: "transform" }}
        transition={{ duration: 1.5 }}
        className="flex flex-row items-center gap-4"
      >
        <a
          href="/api/case-study?download=1"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackCaseStudyPdfDownloaded({ scope: "full" })}
          className="flex items-center gap-1.5 cursor-pointer text-secondary hover:text-primary transition-colors"
          aria-label="Case Study PDF (download)"
          title="Download Case Study PDF"
        >
          <DocumentArrowDownIcon className="w-5 h-5" />
          <span className="uppercase hidden md:inline-flex text-sm">
            Case Study PDF
          </span>
        </a>

        <Link
          href="/#contact"
          className="flex items-center cursor-pointer"
          aria-label="Get in touch via email"
        >
          <SocialIcon
            network="email"
            bgColor="transparent"
            fgColor="var(--color-secondary)"
            as="div"
          />
          <span className="uppercase hidden md:inline-flex text-sm text-secondary">
            Get In Touch
          </span>
        </Link>
      </motion.div>
    </header>
  );
}

export default Header;
