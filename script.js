const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const navigationLinks = [...document.querySelectorAll(".nav-link")];
const projectNote = document.querySelector(".project-note");
const contactForm = document.querySelector("#contact-form");
const sections = [...document.querySelectorAll("main section[id]")];

function showSection(sectionId, updateHistory = false) {
  const activeSection = sections.find((section) => section.id === sectionId);
  if (!activeSection) return;

  sections.forEach((section) => {
    section.hidden = section !== activeSection;
  });
  navigationLinks.forEach((link) => {
    link.classList.toggle("is-active", link.hash === `#${sectionId}`);
  });

  if (updateHistory && window.location.hash !== `#${sectionId}`) {
    window.history.pushState({ sectionId }, "", `#${sectionId}`);
  }
  window.scrollTo(0, 0);
}

function closeNavigation() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navigation.classList.toggle("is-open", !isExpanded);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const sectionId = link.hash.slice(1);
    if (!sections.some((section) => section.id === sectionId)) return;

    event.preventDefault();
    showSection(sectionId, true);
    if (navigation.contains(link)) closeNavigation();
  });
});

const initialSection = window.location.hash.slice(1);
showSection(sections.some((section) => section.id === initialSection) ? initialSection : "home");
window.addEventListener("popstate", () => {
  const sectionId = window.location.hash.slice(1) || "home";
  showSection(sectionId);
});

document.querySelectorAll(".repo-link").forEach((link) => {
  const repositoryUrl = link.dataset.repoUrl.trim();

  if (repositoryUrl) {
    try {
      const url = new URL(repositoryUrl);
      if (url.protocol !== "https:" || url.hostname !== "github.com") {
        throw new Error("Repository links must use a GitHub HTTPS URL.");
      }
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.removeAttribute("aria-disabled");
      return;
    } catch (error) {
      console.error(`Invalid project repository URL: ${repositoryUrl}`, error);
    }
  }

  link.addEventListener("click", (event) => {
    event.preventDefault();
    projectNote.textContent = "Add this project's GitHub repository URL in index.html to activate its link.";
  });
});

document.querySelectorAll(".project-media img, .hero-photo img").forEach((image) => {
  const placeholder = image.nextElementSibling;
  const showScreenshot = () => {
    if (image.naturalWidth > 0) {
      image.hidden = false;
      placeholder.hidden = true;
    }
  };

  image.hidden = true;
  image.addEventListener("load", showScreenshot);
  image.addEventListener("error", () => {
    image.hidden = true;
    placeholder.hidden = false;
  });
  showScreenshot();
});

// Set this to your real email address to enable the contact form's mailto action.
const contactEmail = "";
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formStatus = contactForm.querySelector(".form-status");

  if (!contactEmail) {
    formStatus.textContent = "Add your email address in script.js to enable message delivery.";
    return;
  }

  const formData = new FormData(contactForm);
  const subject = encodeURIComponent(formData.get("subject").toString());
  const body = encodeURIComponent(
    `Name: ${formData.get("name")}\nEmail: ${formData.get("email")}\n\n${formData.get("message")}`,
  );
  window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  formStatus.textContent = "Your email app should open with your message ready to send.";
});

const supportsIntersectionObserver = "IntersectionObserver" in window;

if (supportsIntersectionObserver) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  document.querySelectorAll(".skill-card, .project-card, .timeline-item, .about-copy, .contact-layout").forEach((element) => {
    element.dataset.reveal = "";
    revealObserver.observe(element);
  });

}
