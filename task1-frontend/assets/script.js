/* =========================================================
   HealthSync — shared behaviors
   ========================================================= */
(function(){
  "use strict";

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".main-nav");
  const backdrop = document.querySelector(".nav-backdrop");

  function closeNav(){
    if(!nav) return;
    nav.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    toggle.setAttribute("aria-expanded","false");
  }
  function openNav(){
    nav.classList.add("is-open");
    backdrop.classList.add("is-open");
    toggle.setAttribute("aria-expanded","true");
  }
  if(toggle && nav){
    toggle.addEventListener("click",()=>{
      nav.classList.contains("is-open") ? closeNav() : openNav();
    });
    backdrop.addEventListener("click",closeNav);
    nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeNav));
    document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeNav(); });
  }

  /* ---------- Doctor directory: search + filter ---------- */
  const doctorGrid = document.querySelector("[data-doctor-grid]");
  if(doctorGrid){
    const cards = Array.from(doctorGrid.querySelectorAll(".doctor-card"));
    const searchInput = document.querySelector("[data-doctor-search]");
    const specialtySelect = document.querySelector("[data-specialty-filter]");
    const availSelect = document.querySelector("[data-availability-filter]");
    const chips = document.querySelectorAll("[data-specialty-chip]");
    const emptyState = document.querySelector("[data-empty-state]");
    const resultCount = document.querySelector("[data-result-count]");

    function applyFilters(){
      const q = (searchInput?.value || "").trim().toLowerCase();
      const specialty = specialtySelect?.value || chipActive() || "all";
      const avail = availSelect?.value || "all";
      let shown = 0;

      cards.forEach(card=>{
        const name = card.dataset.name.toLowerCase();
        const spec = card.dataset.specialty;
        const cardAvail = card.dataset.availability;
        const matchesQ = !q || name.includes(q) || spec.toLowerCase().includes(q);
        const matchesSpec = specialty === "all" || spec === specialty;
        const matchesAvail = avail === "all" || cardAvail === avail;
        const visible = matchesQ && matchesSpec && matchesAvail;
        card.style.display = visible ? "" : "none";
        if(visible) shown++;
      });

      if(emptyState) emptyState.classList.toggle("is-visible", shown === 0);
      if(resultCount) resultCount.textContent = `${shown} doctor${shown===1?"":"s"} found`;
    }

    function chipActive(){
      const active = document.querySelector("[data-specialty-chip][aria-pressed='true']");
      return active ? active.dataset.specialtyChip : "all";
    }

    searchInput?.addEventListener("input", applyFilters);
    specialtySelect?.addEventListener("change", applyFilters);
    availSelect?.addEventListener("change", applyFilters);
    chips.forEach(chip=>{
      chip.addEventListener("click",()=>{
        chips.forEach(c=>c.setAttribute("aria-pressed","false"));
        chip.setAttribute("aria-pressed","true");
        if(specialtySelect) specialtySelect.value = chip.dataset.specialtyChip;
        applyFilters();
      });
    });

    applyFilters();
  }

  /* ---------- Booking form validation ---------- */
  const bookingForm = document.querySelector("[data-booking-form]");
  if(bookingForm){
    const successBox = document.querySelector("[data-form-success]");

    const validators = {
      fullName: v => v.trim().length >= 2 || "Enter your full name.",
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address.",
      phone: v => /^[\d\s()+-]{7,}$/.test(v) || "Enter a valid phone number.",
      doctor: v => !!v || "Choose a doctor.",
      date: v => !!v || "Choose a preferred date.",
      reason: v => v.trim().length >= 5 || "Tell us briefly why you're visiting.",
    };

    function fieldWrap(input){ return input.closest(".field"); }

    function validateField(input){
      const rule = validators[input.name];
      if(!rule) return true;
      const result = rule(input.value);
      const wrap = fieldWrap(input);
      if(result === true){
        wrap.classList.remove("has-error");
        return true;
      }else{
        wrap.classList.add("has-error");
        const err = wrap.querySelector(".error");
        if(err) err.textContent = result;
        return false;
      }
    }

    function validateTimeSlot(){
      const checked = bookingForm.querySelector("input[name='slot']:checked");
      const wrap = document.querySelector("[data-slot-error]");
      if(!checked){
        if(wrap) wrap.classList.add("is-visible");
        return false;
      }
      if(wrap) wrap.classList.remove("is-visible");
      return true;
    }

    Object.keys(validators).forEach(name=>{
      const input = bookingForm.elements[name];
      if(input) input.addEventListener("blur", ()=>validateField(input));
    });

    bookingForm.addEventListener("submit", e=>{
      e.preventDefault();
      let valid = true;
      Object.keys(validators).forEach(name=>{
        const input = bookingForm.elements[name];
        if(input && !validateField(input)) valid = false;
      });
      if(!validateTimeSlot()) valid = false;

      if(valid){
        bookingForm.hidden = true;
        if(successBox){
          successBox.classList.add("is-visible");
          successBox.focus();
        }
        updateSummary(true);
      }else{
        const firstError = bookingForm.querySelector(".has-error input, .has-error select, .has-error textarea");
        firstError?.focus();
      }
    });

    /* live summary card */
    function updateSummary(confirmed){
      const sumDoctor = document.querySelector("[data-sum-doctor]");
      const sumDate = document.querySelector("[data-sum-date]");
      const sumSlot = document.querySelector("[data-sum-slot]");
      const doctorSelect = bookingForm.elements["doctor"];
      const dateInput = bookingForm.elements["date"];
      const slot = bookingForm.querySelector("input[name='slot']:checked");

      if(sumDoctor) sumDoctor.textContent = doctorSelect?.value ? doctorSelect.options[doctorSelect.selectedIndex].text : "Not selected";
      if(sumDate) sumDate.textContent = dateInput?.value || "Not selected";
      if(sumSlot) sumSlot.textContent = slot ? slot.value : "Not selected";

      if(confirmed){
        document.querySelectorAll("[data-journey-step]").forEach(li=>{
          li.classList.add("is-done");
          li.classList.remove("is-active");
        });
        const last = document.querySelector("[data-journey-step='confirm']");
        last?.classList.add("is-active");
        last?.classList.remove("is-done");
      }
    }

    bookingForm.addEventListener("change", ()=>updateSummary(false));
    updateSummary(false);
  }

  /* ---------- Testimonial carousel buttons (optional enhancement) ---------- */
  document.querySelectorAll("[data-testi-track]").forEach(track=>{
    const prev = track.parentElement.querySelector("[data-testi-prev]");
    const next = track.parentElement.querySelector("[data-testi-next]");
    const scrollAmt = () => track.querySelector(".testi-card")?.offsetWidth + 18 || 320;
    prev?.addEventListener("click", ()=> track.scrollBy({left:-scrollAmt(), behavior:"smooth"}));
    next?.addEventListener("click", ()=> track.scrollBy({left:scrollAmt(), behavior:"smooth"}));
  });

  /* ---------- Contact form (lightweight validation) ---------- */
  const contactForm = document.querySelector("[data-contact-form]");
  if(contactForm){
    contactForm.addEventListener("submit", e=>{
      e.preventDefault();
      const name = contactForm.elements["name"];
      const email = contactForm.elements["email"];
      const message = contactForm.elements["message"];
      let valid = true;
      [name, email, message].forEach(el=>{
        if(!el.value.trim()) valid = false;
      });
      if(email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) valid = false;

      if(valid){
        const btn = contactForm.querySelector("button[type=submit]");
        btn.textContent = "Message sent";
        btn.disabled = true;
        contactForm.reset();
        setTimeout(()=>{ btn.textContent = "Send message"; btn.disabled = false; }, 3000);
      }else{
        contactForm.reportValidity();
      }
    });
  }

  /* ---------- Current year ---------- */
  document.querySelectorAll("[data-year]").forEach(el=> el.textContent = new Date().getFullYear());

})();
