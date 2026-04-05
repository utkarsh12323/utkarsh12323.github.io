/* ═══════════════════════════════════════════
   AXIOM — app.js
   Handles: Cursor, Three.js Hero, Scroll
   Reveals, Counters, Magnetic Buttons,
   Smooth Navigation, Form Submit
═══════════════════════════════════════════ */

(function () {
  "use strict";

  /* ─────────────────────────────────────────
     1. CUSTOM CURSOR
  ───────────────────────────────────────── */
  const cursor = document.getElementById("cursor");
  const follower = document.getElementById("cursor-follower");
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  });

  function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    follower.style.left = followerX + "px";
    follower.style.top = followerY + "px";
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect on interactive elements
  const hoverEls = document.querySelectorAll(
    "a, button, .project-card, .service-item, input, select, textarea, .skill-chip"
  );
  hoverEls.forEach((el) => {
    el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
  });

  /* ─────────────────────────────────────────
     2. THREE.JS HERO SCENE
  ───────────────────────────────────────── */
  const canvas = document.getElementById("heroCanvas");

  if (canvas && window.THREE) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);

    // ── Particle Field ──
    const particleCount = 1800;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const goldColor = new THREE.Color(0xc9a84c);
    const dimColor = new THREE.Color(0x3a3632);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3]     = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 12;
      positions[i3 + 2] = (Math.random() - 0.5) * 10 - 2;

      const t = Math.random();
      const col = dimColor.clone().lerp(goldColor, t * 0.3);
      colors[i3]     = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;

      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    const particleMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geo, particleMat);
    scene.add(particles);

    // ── Floating Geometric Meshes ──
    const meshes = [];

    function addMesh(geometry, x, y, z, wireframe = true) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xc9a84c,
        wireframe,
        opacity: 0.12,
        transparent: true,
      });
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      meshes.push(mesh);
      return mesh;
    }

    // Icosahedron — large center
    const ico = addMesh(new THREE.IcosahedronGeometry(1.6, 1), 0, 0, -1);

    // Torus — left
    const tor = addMesh(new THREE.TorusGeometry(0.7, 0.03, 16, 80), -3.5, 1, -2);

    // Octahedron — right
    const oct = addMesh(new THREE.OctahedronGeometry(0.6, 0), 3.5, -0.8, -1.5);

    // Small sphere — accent
    const sph = addMesh(new THREE.SphereGeometry(0.25, 12, 12), -2, -1.5, 0, false);
    sph.material.opacity = 0.3;
    sph.material.color.set(0xe2c47a);

    // Lines — horizontal grid
    const lineMat = new THREE.LineBasicMaterial({ color: 0x3a3632, opacity: 0.4, transparent: true });
    for (let i = -5; i <= 5; i += 2.5) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-10, i * 0.5, -4),
        new THREE.Vector3(10, i * 0.5, -4),
      ]);
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    // ── Mouse parallax ──
    let targetRotX = 0, targetRotY = 0;
    let currRotX = 0, currRotY = 0;

    document.addEventListener("mousemove", (e) => {
      targetRotY = ((e.clientX / window.innerWidth) - 0.5) * 0.4;
      targetRotX = ((e.clientY / window.innerHeight) - 0.5) * -0.3;
    });

    // ── Animation loop ──
    let time = 0;
    function animateScene() {
      requestAnimationFrame(animateScene);
      time += 0.005;

      currRotY += (targetRotY - currRotY) * 0.04;
      currRotX += (targetRotX - currRotX) * 0.04;

      scene.rotation.y = currRotY;
      scene.rotation.x = currRotX;

      ico.rotation.x = time * 0.3;
      ico.rotation.y = time * 0.2;
      tor.rotation.x = time * 0.4;
      tor.rotation.z = time * 0.15;
      oct.rotation.y = -time * 0.35;
      oct.rotation.z = time * 0.2;
      sph.position.y = -1.5 + Math.sin(time * 1.2) * 0.4;

      particles.rotation.y = time * 0.03;
      particles.rotation.x = Math.sin(time * 0.15) * 0.05;

      renderer.render(scene, camera);
    }
    animateScene();

    // ── Resize ──
    window.addEventListener("resize", () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
  }

  /* ─────────────────────────────────────────
     3. SCROLL REVEAL (IntersectionObserver)
  ───────────────────────────────────────── */
  const reveals = document.querySelectorAll(".scroll-reveal");
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = (i % 4) * 0.08 + "s";
          entry.target.classList.add("visible");
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => revealObs.observe(el));

  /* ─────────────────────────────────────────
     4. COUNTER ANIMATION
  ───────────────────────────────────────── */
  const counters = document.querySelectorAll(".counter-num");
  const counterObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => counterObs.observe(el));

  function animateCounter(el) {
    const target = parseInt(el.getAttribute("data-target"), 10);
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ─────────────────────────────────────────
     5. NAVIGATION — Scroll Behavior
  ───────────────────────────────────────── */
  const nav = document.getElementById("nav");
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 80);
  });

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
        // close mobile menu if open
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  });

  /* ─────────────────────────────────────────
     6. MOBILE MENU
  ───────────────────────────────────────── */
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobileMenu");
  let menuOpen = false;

  burger.addEventListener("click", () => {
    menuOpen = !menuOpen;
    mobileMenu.style.display = "flex";
    requestAnimationFrame(() => mobileMenu.classList.toggle("open", menuOpen));
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const spans = burger.querySelectorAll("span");
    if (menuOpen) {
      spans[0].style.transform = "rotate(45deg) translate(5px, 5px)";
      spans[1].style.transform = "rotate(-45deg) translate(5px, -5px)";
    } else {
      spans[0].style.transform = "";
      spans[1].style.transform = "";
    }
  });

  /* ─────────────────────────────────────────
     7. MAGNETIC BUTTON EFFECT
  ───────────────────────────────────────── */
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.35;
      const dy = (e.clientY - cy) * 0.35;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  /* ─────────────────────────────────────────
     8. PARALLAX ON SCROLL
  ───────────────────────────────────────── */
  const heroContent = document.querySelector(".hero-content");

  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY;

    // Subtle hero content parallax
    if (heroContent && scrolled < window.innerHeight) {
      heroContent.style.transform = `translateY(${scrolled * 0.2}px)`;
      heroContent.style.opacity = 1 - scrolled / (window.innerHeight * 0.7);
    }
  }, { passive: true });

  /* ─────────────────────────────────────────
     9. PROJECT CARD — Tilt Effect
  ───────────────────────────────────────── */
  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 4}deg) translateZ(8px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  /* ─────────────────────────────────────────
     10. FORM SUBMIT
  ───────────────────────────────────────── */
  window.handleSubmit = function (e) {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]");
    const success = document.getElementById("formSuccess");
    btn.textContent = "Sending...";
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = "Send Message →";
      btn.disabled = false;
      success.classList.add("show");
      e.target.reset();
      setTimeout(() => success.classList.remove("show"), 5000);
    }, 1400);
  };

  /* ─────────────────────────────────────────
     11. PAGE LOAD TRANSITION
  ───────────────────────────────────────── */
  window.addEventListener("load", () => {
    document.body.style.opacity = "0";
    document.body.style.transition = "opacity 0.6s ease";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.style.opacity = "1";
      });
    });
  });

  /* ─────────────────────────────────────────
     12. SERVICE ITEM — hover line reveal
  ───────────────────────────────────────── */
  document.querySelectorAll(".service-item").forEach((item) => {
    item.addEventListener("mouseenter", () => {
      item.querySelector("h3").style.color = "var(--gold)";
    });
    item.addEventListener("mouseleave", () => {
      item.querySelector("h3").style.color = "";
    });
  });

})();
