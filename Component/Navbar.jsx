"use client";

import React, { useState, useEffect } from "react";
import { Link } from "react-scroll";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

const navLinks = [
  { name: "Home", target: "home" },
  { name: "About", target: "about" },
  { name: "Projects", target: "projects" },
  { name: "Skills", target: "skills" },
  { name: "Contact", target: "contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home"); // Active state track panna

  // Context-la irunthu value-va edukkurom
  const { theme, updateTheme } = useTheme();

  // Scroll effect handling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed -top-2 left-0 w-full z-50 transition-all duration-300 border-b ${
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-border/50 py-2"
          : "bg-neutral-50/50 dark:bg-neutral-900/50 border-transparent py-4"
      }`}
    >
      {/* Click Outside to Close Theme Dropdown */}
      {themeOpen && (
        <div
          className="fixed inset-0 z-40 bg-transparent"
          onClick={() => setThemeOpen(false)}
        />
      )}

      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05 }}
            className="relative group cursor-pointer"
          >
            <Link to="home" smooth={true} duration={500}>
              <span className="text-2xl font-bold tracking-[0.2em] font-sans text-foreground flex items-center gap-1">
                <span className="text-primary">&lt;</span>
                DEV
                <span className="text-primary">/&gt;</span>
              </span>
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
            </Link>
          </motion.div>

          {/* Right Side Controls */}
          <div className="flex items-center space-x-2 sm:space-x-4 lg:space-x-10">
            {/* Desktop Nav Links */}
            <div className="hidden lg:block">
              <div className="flex items-center space-x-10">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.target}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative group"
                  >
                    <Link
                      to={link.target}
                      smooth={true}
                      duration={500}
                      offset={-70}
                      spy={true}
                      // activeClass="text-primary font-bold"
                      onSetActive={() => setActiveNav(link.target)}
                      className="cursor-pointer text-[12px] tracking-widest hover:text-primary transition-all duration-300 font-sans uppercase block py-2"
                    >
                      {link.name}
                      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                    </Link>
                    {activeNav === link.target && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* --- Theme Toggle via Context --- */}
            <div className="relative z-50">
              <button
                onClick={() => setThemeOpen(!themeOpen)}
                className="p-2 rounded-full hover:bg-accent transition-colors border border-border/50 flex items-center justify-center text-foreground bg-background"
              >
                <Sun className="h-[1.1rem] w-[1.1rem] sm:h-[1.2rem] sm:w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.1rem] w-[1.1rem] sm:h-[1.2rem] sm:w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </button>

              <AnimatePresence>
                {themeOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute right-0 mt-3 w-36 rounded-xl border border-border bg-background shadow-2xl overflow-hidden py-1 z-50 font-sans"
                  >
                    <button
                      onClick={() => {
                        updateTheme("light");
                        setThemeOpen(false);
                      }}
                      className={`w-full flex items-center space-x-2 px-3 py-2.5 text-sm hover:bg-accent transition-colors ${theme === "light" ? "text-primary font-semibold" : "text-foreground"}`}
                    >
                      <Sun size={16} /> <span>Light</span>
                    </button>
                    <button
                      onClick={() => {
                        updateTheme("dark");
                        setThemeOpen(false);
                      }}
                      className={`w-full flex items-center space-x-2 px-3 py-2.5 text-sm hover:bg-accent transition-colors ${theme === "dark" ? "text-primary font-semibold" : "text-foreground"}`}
                    >
                      <Moon size={16} /> <span>Dark</span>
                    </button>
                    <button
                      onClick={() => {
                        updateTheme("system");
                        setThemeOpen(false);
                      }}
                      className={`w-full flex items-center space-x-2 px-3 py-2.5 text-sm hover:bg-accent transition-colors ${theme === "system" ? "text-primary font-semibold" : "text-foreground"}`}
                    >
                      <Monitor size={16} /> <span>System</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Hamburger */}
            <div className="lg:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-foreground hover:bg-accent rounded-md transition-colors"
              >
                {isOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden absolute top-full left-0 w-full bg-background/95 backdrop-blur-2xl border-b border-border shadow-xl overflow-hidden"
          >
            <div className="flex flex-col p-6 space-y-5 text-center">
              {navLinks.map((link) => (
                <div key={link.target} className="relative w-fit px-4 py-2">
                  <Link
                    key={link.target}
                    to={link.target}
                    smooth={true}
                    duration={500}
                    offset={-70}
                    onClick={() => setIsOpen(false)}
                    spy={true}
                    activeClass="text-primary font-bold"
                    className="text-lg font-sans tracking-widest uppercase transition-all duration-300 text-foreground"
                  >
                    {link.name}
                  </Link>
                  {activeNav === link.target && (
                    <motion.div
                      layoutId="nav-underline-mobile"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
