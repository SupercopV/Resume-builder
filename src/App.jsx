import { useState, useRef, useEffect } from "react";

const defaultData = {
  name: "Alex Johnson",
  location: "San Francisco, CA",
  phone: "+1 (415) 555-0192",
  email: "alex.johnson@email.com",
  education: {
    institution: "University of California, Berkeley",
    location: "Berkeley, CA",
    degree: "Bachelor of Science in Computer Science (B.S. – CS)",
    graduation: "Expected Graduation: May 2026",
    cgpa: "3.82 / 4.00",
    courses: "Data Structures & Algorithms, Operating Systems, Database Systems, Machine Learning, Computer Networks"
  },
  summary: "Aspiring Software Engineer with hands-on experience in full-stack development, machine learning, and cloud infrastructure. Passionate about scalable systems and AI-driven product development.",
  experience: [
    {
      id: 1,
      title: "Software Engineering Intern",
      company: "Stripe",
      duration: "Jun 2025 – Aug 2025",
      bullets: [
        "Built an internal dashboard for monitoring payment pipeline health, reducing incident response time by 35%.",
        "Refactored legacy Ruby on Rails APIs to GraphQL, improving query performance by 2×."
      ]
    },
    {
      id: 2,
      title: "Machine Learning Intern",
      company: "Weights & Biases",
      duration: "Jan 2025 – Mar 2025",
      bullets: [
        "Developed a training run anomaly detector using time-series classification (F1: 0.91).",
        "Integrated the model into the W&B SDK as an optional callback, adopted by 200+ users in beta."
      ]
    }
  ],
  projects: [
    {
      id: 1,
      name: "QueryMind – AI-Powered SQL Assistant",
      stack: "Python, FastAPI, React, PostgreSQL, OpenAI API, Docker",
      bullets: [
        "Built a natural language to SQL tool; achieved 88% accuracy on TPC-H benchmark.",
        "Deployed on Railway with React frontend; 300+ active users within two weeks of launch."
      ]
    },
    {
      id: 2,
      name: "LiveSync – Real-Time Collaborative Editor",
      stack: "Node.js, Socket.IO, React, Redis, MongoDB",
      bullets: [
        "Implemented CRDT-based conflict resolution for simultaneous multi-user editing.",
        "Reduced sync latency to under 80ms using Redis pub/sub and optimistic UI updates."
      ]
    }
  ],
  activities: [
    "Open-source contributor to LangChain — merged 3 PRs adding tool-use improvements.",
    "Mentor at CodePath Intro to CS bootcamp, supporting 15 first-generation college students."
  ],
  skills: {
    languages: "Python, JavaScript, TypeScript, Go, Java",
    web: "React.js, Next.js, Node.js, FastAPI, Django, GraphQL",
    databases: "PostgreSQL, MongoDB, Redis, SQLite",
    cloud: "AWS (EC2, S3, Lambda), GCP, Docker, Kubernetes, Linux",
    tools: "Git, GitHub, Figma, Postman, Prometheus",
    soft: "Communication, Problem-Solving, Ownership, Collaboration, Adaptability",
    spoken: "English, Spanish"
  },
  certifications: [
    "AWS Certified Solutions Architect – Associate",
    "Deep Learning Specialization – Coursera (deeplearning.ai)",
    "Certified Kubernetes Application Developer (CKAD) – Linux Foundation"
  ],
  awards: [
    "1st Place – CalHacks 2024 (AI Track) for QueryMind project",
    "Dean's Honor List – Fall 2023, Spring 2024, Fall 2024"
  ]
};

const SKILL_ROWS = [
  { key: "languages", label: "Programming Languages" },
  { key: "web",       label: "Web Technologies" },
  { key: "databases", label: "Databases" },
  { key: "cloud",     label: "Cloud & DevOps" },
  { key: "tools",     label: "Tools" },
  { key: "soft",      label: "Soft Skills" },
  { key: "spoken",    label: "Languages" },
];

const TOGGLEABLE_SECTIONS = [
  { key: "summary",       label: "Professional Summary" },
  { key: "experience",    label: "Work Experience" },
  { key: "projects",      label: "Projects" },
  { key: "activities",    label: "Activities" },
  { key: "certifications",label: "Certifications" },
  { key: "awards",        label: "Awards" },
  { key: "cgpa",          label: "CGPA" },
  { key: "courses",       label: "Relevant Courses" },
  ...SKILL_ROWS.map(s => ({ key: `skill_${s.key}`, label: s.label })),
];

const PAGE_H = 1056;
const PAGE_W = 794;

function EditableText({ value, onChange, multiline, style, placeholder }) {
  const [hover, setHover] = useState(false);
  const base = {
    width: "100%", border: "1px dashed transparent", outline: "none",
    background: "transparent", fontFamily: "inherit", fontSize: "inherit",
    color: "inherit", padding: "1px 2px", borderRadius: "2px",
    resize: "none", lineHeight: "inherit", boxSizing: "border-box", ...style
  };
  const hov = { borderColor: "#93c5fd", background: "#eff6ff" };
  const props = {
    value, onChange: e => onChange(e.target.value), placeholder,
    style: { ...base, ...(hover ? hov : {}) },
    onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false)
  };
  if (multiline) return <textarea {...props} rows={Math.max(1, (value || "").split("\n").length)} />;
  return <input {...props} />;
}

function SectionShell({ title, onRemove, children }) {
  const [hover, setHover] = useState(false);
  return (
    <div style={{ marginBottom: "10px" }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div style={{
        fontSize: "10.5px", fontWeight: "700", textTransform: "uppercase",
        letterSpacing: "0.08em", borderBottom: "1.5px solid #1a1a1a",
        paddingBottom: "1px", marginBottom: "4px", color: "#1a1a1a",
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <span>{title}</span>
        {hover && onRemove && (
          <button onClick={onRemove} style={{
            background: "#fee2e2", border: "1px solid #fca5a5", color: "#dc2626",
            borderRadius: "4px", padding: "0px 6px", fontSize: "9px", cursor: "pointer", fontWeight: "600"
          }}>✕ Remove</button>
        )}
      </div>
      {children}
    </div>
  );
}

async function loadScript(src, check) {
  if (check()) return;
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

// Clones the resume node and replaces all input/textarea with plain spans
// so html2canvas captures the actual typed text correctly.
function buildPrintClone(el) {
  const clone = el.cloneNode(true);

  // Copy computed styles that matter for layout
  clone.style.position = "fixed";
  clone.style.top = "-9999px";
  clone.style.left = "-9999px";
  clone.style.width = `${PAGE_W}px`;
  clone.style.minHeight = `${PAGE_H}px`;
  clone.style.overflow = "visible";
  clone.style.boxShadow = "none";
  clone.style.background = "#fff";

  // Replace inputs with span
  const origInputs = el.querySelectorAll("input");
  const cloneInputs = clone.querySelectorAll("input");
  origInputs.forEach((orig, i) => {
    const span = document.createElement("span");
    // Copy all inline styles from the original input
    span.style.cssText = window.getComputedStyle(orig).cssText;
    span.style.border = "none";
    span.style.background = "transparent";
    span.style.display = "inline";
    span.style.fontFamily = "inherit";
    span.style.fontSize = "inherit";
    span.style.color = "inherit";
    span.style.lineHeight = "inherit";
    span.style.padding = "1px 2px";
    span.textContent = orig.value;
    cloneInputs[i].replaceWith(span);
  });

  // Replace textareas with div
  const origTAs = el.querySelectorAll("textarea");
  const cloneTAs = clone.querySelectorAll("textarea");
  origTAs.forEach((orig, i) => {
    const div = document.createElement("div");
    div.style.cssText = window.getComputedStyle(orig).cssText;
    div.style.border = "none";
    div.style.background = "transparent";
    div.style.fontFamily = "inherit";
    div.style.fontSize = "inherit";
    div.style.color = "inherit";
    div.style.lineHeight = "inherit";
    div.style.whiteSpace = "pre-wrap";
    div.style.padding = "1px 2px";
    div.style.width = "100%";
    div.textContent = orig.value;
    cloneTAs[i].replaceWith(div);
  });

  // Remove all buttons from clone
  clone.querySelectorAll("button").forEach(b => b.remove());

  // Remove the page-boundary dashed div
  clone.querySelectorAll("div").forEach(d => {
    if (d.style.borderTop && d.style.borderTop.includes("dashed")) {
      d.style.borderTop = "none";
    }
  });

  document.body.appendChild(clone);
  return clone;
}

// Loads html2canvas + jsPDF from CDN and returns a download function
function useDownloadPDF(resumePageId) {
  const [downloading, setDownloading] = useState(false);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      await loadScript(
        "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
        () => !!window.html2canvas
      );
      await loadScript(
        "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
        () => !!window.jspdf
      );

      const el = document.getElementById(resumePageId);
      if (!el) throw new Error("Resume element not found");

      const clone = buildPrintClone(el);

      const canvas = await window.html2canvas(clone, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        width: PAGE_W,
        height: PAGE_H,
        windowWidth: PAGE_W,
        scrollX: 0,
        scrollY: 0,
      });

      document.body.removeChild(clone);

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const imgData = canvas.toDataURL("image/png");
      pdf.addImage(imgData, "PNG", 0, 0, 210, 297);
      pdf.save("resume.pdf");
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("PDF download failed: " + err.message);
    } finally {
      setDownloading(false);
    }
  };

  return { downloadPDF, downloading };
}

export default function ResumeBuilder() {
  const [data, setData] = useState(defaultData);
  const [hidden, setHidden] = useState({});
  const [showPanel, setShowPanel] = useState(false);
  const resumeRef = useRef(null);
  const [overflowing, setOverflowing] = useState(false);
  const { downloadPDF, downloading } = useDownloadPDF("resume-page");

  const hideSection = (key) => setHidden(p => ({ ...p, [key]: true }));
  const showSection = (key) => setHidden(p => { const n = { ...p }; delete n[key]; return n; });
  const isHidden = (key) => !!hidden[key];

  useEffect(() => {
    if (resumeRef.current) {
      setOverflowing(resumeRef.current.scrollHeight > PAGE_H + 4);
    }
  });

  const update = (path, value) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let obj = copy;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
      obj[keys[keys.length - 1]] = value;
      return copy;
    });
  };

  const updateArr = (path, idx, field, value) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr[idx][field] = value; return copy;
    });
  };

  const updateBullet = (path, ii, bi, value) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr[ii].bullets[bi] = value; return copy;
    });
  };

  const addBullet = (path, ii) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr[ii].bullets.push("New bullet point."); return copy;
    });
  };

  const removeBullet = (path, ii, bi) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr[ii].bullets.splice(bi, 1); return copy;
    });
  };

  const addItem = (path, tmpl) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr.push({ ...tmpl, id: Date.now() }); return copy;
    });
  };

  const removeItem = (path, idx) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr.splice(idx, 1); return copy;
    });
  };

  const updateSimple = (path, idx, value) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr[idx] = value; return copy;
    });
  };

  const addSimple = (path, def) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr.push(def); return copy;
    });
  };

  const removeSimple = (path, idx) => {
    const keys = path.split(".");
    setData(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      let arr = copy; for (const k of keys) arr = arr[k];
      arr.splice(idx, 1); return copy;
    });
  };

  const hiddenCount = Object.keys(hidden).length;
  const visibleSkills = SKILL_ROWS.filter(s => !isHidden(`skill_${s.key}`));
  const showAdditional = visibleSkills.length > 0 || !isHidden("certifications") || !isHidden("awards");

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#e2e8f0", minHeight: "100vh" }}>

      {/* Toolbar */}
      <div style={{
        background: "#1e293b", color: "#fff", padding: "9px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100, gap: "10px", flexWrap: "wrap"
      }}>
        <div style={{ fontWeight: "700", fontSize: "14px" }}>📄 Resume Builder</div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          {overflowing ? (
            <span style={{
              background: "#7f1d1d", color: "#fca5a5", border: "1px solid #ef4444",
              borderRadius: "6px", padding: "4px 10px", fontSize: "11px", fontWeight: "600"
            }}>⚠ Exceeds 1 page — remove sections or shorten bullets</span>
          ) : (
            <span style={{ color: "#4ade80", fontSize: "11px", fontWeight: "500" }}>✓ Fits on 1 page</span>
          )}
          <button onClick={() => setShowPanel(p => !p)} style={{
            background: showPanel ? "#334155" : "#475569", color: "#fff",
            border: "1px solid #64748b", borderRadius: "6px", padding: "5px 12px",
            fontSize: "12px", cursor: "pointer", fontWeight: "500"
          }}>⚙ Sections {hiddenCount > 0 && `(${hiddenCount} hidden)`}</button>
          <button
            onClick={downloadPDF}
            disabled={downloading}
            style={{
              background: downloading ? "#1d4ed8" : "#2563eb", color: "#fff", border: "none",
              borderRadius: "6px", padding: "6px 14px", fontWeight: "600", fontSize: "12px",
              cursor: downloading ? "not-allowed" : "pointer", opacity: downloading ? 0.8 : 1,
              display: "flex", alignItems: "center", gap: "5px"
            }}>
            {downloading ? "⏳ Generating..." : "⬇ Download PDF"}
          </button>
        </div>
      </div>

      {/* Sections Panel */}
      {showPanel && (
        <div style={{
          background: "#1e293b", borderTop: "1px solid #334155",
          padding: "10px 20px", display: "flex", flexWrap: "wrap", gap: "7px", alignItems: "center"
        }}>
          {TOGGLEABLE_SECTIONS.map(s => (
            <button key={s.key} onClick={() => isHidden(s.key) ? showSection(s.key) : hideSection(s.key)}
              style={{
                background: isHidden(s.key) ? "#374151" : "#14532d",
                color: isHidden(s.key) ? "#9ca3af" : "#bbf7d0",
                border: `1px solid ${isHidden(s.key) ? "#4b5563" : "#16a34a"}`,
                borderRadius: "20px", padding: "3px 11px", fontSize: "11px",
                cursor: "pointer", fontWeight: "500"
              }}>
              {isHidden(s.key) ? "＋" : "✓"} {s.label}
            </button>
          ))}
          <span style={{ color: "#64748b", fontSize: "11px", marginLeft: "4px" }}>Green = visible</span>
        </div>
      )}

      {/* Page */}
      <div style={{ padding: "20px 0 40px", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: `${PAGE_W}px`, position: "relative" }}>
          <div id="resume-page" style={{
            background: "#fff",
            boxShadow: "0 2px 20px rgba(0,0,0,0.15)",
            width: `${PAGE_W}px`,
            minHeight: `${PAGE_H}px`,
            position: "relative",
            overflow: "hidden"
          }}>
            {/* Page boundary line */}
            <div style={{
              position: "absolute", top: `${PAGE_H}px`, left: 0, right: 0,
              borderTop: overflowing ? "2px dashed #ef4444" : "2px dashed #e2e8f0",
              zIndex: 10, pointerEvents: "none"
            }} />

            {/* Resume content */}
            <div ref={resumeRef} style={{
              fontFamily: "'Times New Roman', Times, serif",
              fontSize: "10px", color: "#1a1a1a", lineHeight: "1.38",
              padding: "28px 40px",
            }}>

              {/* Header */}
              <div style={{ textAlign: "center", marginBottom: "8px" }}>
                <div style={{ fontSize: "18px", fontWeight: "700", marginBottom: "2px" }}>
                  <EditableText value={data.name} onChange={v => update("name", v)} style={{ textAlign: "center", fontSize: "18px", fontWeight: "700" }} />
                </div>
                <div style={{ fontSize: "9.5px", display: "flex", justifyContent: "center", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <EditableText value={data.location} onChange={v => update("location", v)} style={{ fontSize: "9.5px", width: "auto" }} />
                  <span style={{ color: "#666" }}>|</span>
                  <EditableText value={data.phone} onChange={v => update("phone", v)} style={{ fontSize: "9.5px", width: "auto" }} />
                  <span style={{ color: "#666" }}>|</span>
                  <EditableText value={data.email} onChange={v => update("email", v)} style={{ fontSize: "9.5px", width: "auto" }} />
                </div>
              </div>

              {/* Education */}
              <SectionShell title="Education">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <EditableText value={data.education.institution} onChange={v => update("education.institution", v)} style={{ fontWeight: "700", fontSize: "10px" }} />
                  <EditableText value={data.education.location} onChange={v => update("education.location", v)} style={{ textAlign: "right", width: "150px", fontSize: "10px", flexShrink: 0 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <EditableText value={data.education.degree} onChange={v => update("education.degree", v)} style={{ fontStyle: "italic", fontSize: "10px" }} />
                  <EditableText value={data.education.graduation} onChange={v => update("education.graduation", v)} style={{ textAlign: "right", width: "180px", fontSize: "10px", flexShrink: 0, whiteSpace: "nowrap" }} />
                </div>
                {!isHidden("cgpa") && (
                  <div style={{ fontSize: "10px" }}>
                    CGPA: <EditableText value={data.education.cgpa} onChange={v => update("education.cgpa", v)} style={{ display: "inline", width: "70px", fontSize: "10px" }} />
                  </div>
                )}
                {!isHidden("courses") && (
                  <EditableText value={data.education.courses} onChange={v => update("education.courses", v)} multiline style={{ fontSize: "9.5px", marginTop: "1px" }} />
                )}
              </SectionShell>

              {/* Summary */}
              {!isHidden("summary") && (
                <SectionShell title="Professional Summary" onRemove={() => hideSection("summary")}>
                  <EditableText value={data.summary} onChange={v => update("summary", v)} multiline style={{ fontSize: "10px" }} />
                </SectionShell>
              )}

              {/* Experience */}
              {!isHidden("experience") && (
                <SectionShell title="Work Experience" onRemove={() => hideSection("experience")}>
                  {data.experience.map((exp, i) => (
                    <div key={exp.id} style={{ marginBottom: "6px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <EditableText value={exp.title} onChange={v => updateArr("experience", i, "title", v)} style={{ fontWeight: "700", fontSize: "10px" }} />
                        <EditableText value={exp.duration} onChange={v => updateArr("experience", i, "duration", v)} style={{ textAlign: "right", width: "160px", fontSize: "10px", flexShrink: 0, whiteSpace: "nowrap" }} />
                      </div>
                      <EditableText value={exp.company} onChange={v => updateArr("experience", i, "company", v)} style={{ fontStyle: "italic", fontSize: "10px" }} />
                      <ul style={{ margin: "2px 0 0 14px", padding: 0 }}>
                        {exp.bullets.map((b, bi) => (
                          <li key={bi} style={{ display: "flex", alignItems: "flex-start", gap: "3px", marginBottom: "1px" }}>
                            <EditableText value={b} onChange={v => updateBullet("experience", i, bi, v)} style={{ flex: 1, fontSize: "10px" }} />
                            <button onClick={() => removeBullet("experience", i, bi)} style={xBtn}>×</button>
                          </li>
                        ))}
                      </ul>
                      <div style={{ display: "flex", gap: "5px", marginTop: "2px" }}>
                        <button onClick={() => addBullet("experience", i)} style={addBtn}>+ bullet</button>
                        {data.experience.length > 1 && <button onClick={() => removeItem("experience", i)} style={removeBtn}>− entry</button>}
                      </div>
                    </div>
                  ))}
                  <button onClick={() => addItem("experience", { title: "Role Title", company: "Company Name", duration: "Mon Year – Mon Year", bullets: ["Key responsibility or achievement."] })} style={addSectionBtn}>+ Add Experience</button>
                </SectionShell>
              )}

              {/* Projects */}
              {!isHidden("projects") && (
                <SectionShell title="Projects" onRemove={() => hideSection("projects")}>
                  {data.projects.map((proj, i) => (
                    <div key={proj.id} style={{ marginBottom: "6px" }}>
                      <EditableText value={proj.name} onChange={v => updateArr("projects", i, "name", v)} style={{ fontWeight: "700", fontSize: "10px" }} />
                      <div style={{ fontSize: "10px" }}>
                        <span style={{ fontWeight: "600" }}>Tech Stack:</span>{" "}
                        <EditableText value={proj.stack} onChange={v => updateArr("projects", i, "stack", v)} style={{ display: "inline", fontSize: "10px" }} />
                      </div>
                      <ul style={{ margin: "2px 0 0 14px", padding: 0 }}>
                        {proj.bullets.map((b, bi) => (
                          <li key={bi} style={{ display: "flex", alignItems: "flex-start", gap: "3px", marginBottom: "1px" }}>
                            <EditableText value={b} onChange={v => updateBullet("projects", i, bi, v)} style={{ flex: 1, fontSize: "10px" }} />
                            <button onClick={() => removeBullet("projects", i, bi)} style={xBtn}>×</button>
                          </li>
                        ))}
                      </ul>
                      <div style={{ display: "flex", gap: "5px", marginTop: "2px" }}>
                        <button onClick={() => addBullet("projects", i)} style={addBtn}>+ bullet</button>
                        {data.projects.length > 1 && <button onClick={() => removeItem("projects", i)} style={removeBtn}>− entry</button>}
                      </div>
                    </div>
                  ))}
                  <button onClick={() => addItem("projects", { name: "Project Name", stack: "React, Node.js", bullets: ["What you built and its impact."] })} style={addSectionBtn}>+ Add Project</button>
                </SectionShell>
              )}

              {/* Activities */}
              {!isHidden("activities") && (
                <SectionShell title="Activities" onRemove={() => hideSection("activities")}>
                  <ul style={{ margin: "0 0 0 14px", padding: 0 }}>
                    {data.activities.map((a, i) => (
                      <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "3px", marginBottom: "1px" }}>
                        <EditableText value={a} onChange={v => updateSimple("activities", i, v)} style={{ flex: 1, fontSize: "10px" }} />
                        {data.activities.length > 1 && <button onClick={() => removeSimple("activities", i)} style={xBtn}>×</button>}
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => addSimple("activities", "New activity or involvement.")} style={addSectionBtn}>+ Add Activity</button>
                </SectionShell>
              )}

              {/* Additional */}
              {showAdditional && (
                <SectionShell title="Additional">

                  {visibleSkills.map(({ key, label }) => (
                    <SkillRow
                      key={key}
                      label={label}
                      value={data.skills[key]}
                      onChange={v => update(`skills.${key}`, v)}
                      onRemove={() => hideSection(`skill_${key}`)}
                    />
                  ))}

                  {!isHidden("certifications") && (
                    <div style={{ fontSize: "10px", marginTop: visibleSkills.length > 0 ? "4px" : "0" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontWeight: "700" }}>Certifications & Training:</span>
                        <button onClick={() => hideSection("certifications")} style={inlineRemoveBtn}>✕</button>
                      </div>
                      <ul style={{ margin: "1px 0 0 14px", padding: 0 }}>
                        {data.certifications.map((c, i) => (
                          <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "3px" }}>
                            <EditableText value={c} onChange={v => updateSimple("certifications", i, v)} style={{ flex: 1, fontSize: "10px" }} />
                            {data.certifications.length > 1 && <button onClick={() => removeSimple("certifications", i)} style={xBtn}>×</button>}
                          </li>
                        ))}
                      </ul>
                      <button onClick={() => addSimple("certifications", "New Certification – Issuer")} style={addSectionBtn}>+ Add</button>
                    </div>
                  )}

                  {!isHidden("awards") && (
                    <div style={{ fontSize: "10px", marginTop: "4px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span style={{ fontWeight: "700" }}>Awards:</span>
                        <button onClick={() => hideSection("awards")} style={inlineRemoveBtn}>✕</button>
                      </div>
                      <ul style={{ margin: "1px 0 0 14px", padding: 0 }}>
                        {data.awards.map((a, i) => (
                          <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "3px" }}>
                            <EditableText value={a} onChange={v => updateSimple("awards", i, v)} style={{ flex: 1, fontSize: "10px" }} />
                            {data.awards.length > 1 && <button onClick={() => removeSimple("awards", i)} style={xBtn}>×</button>}
                          </li>
                        ))}
                      </ul>
                      <button onClick={() => addSimple("awards", "New Award – Institution")} style={addSectionBtn}>+ Add</button>
                    </div>
                  )}

                </SectionShell>
              )}

            </div>
          </div>
        </div>

        <p style={{ color: "#94a3b8", fontSize: "11px", marginTop: "10px", textAlign: "center" }}>
          Dashed line = A4 boundary · Keep content above it for single-page print
        </p>
      </div>
    </div>
  );
}

function SkillRow({ label, value, onChange, onRemove }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      style={{ fontSize: "10px", display: "flex", gap: "3px", marginBottom: "1px", alignItems: "center" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <span style={{ fontWeight: "700", whiteSpace: "nowrap" }}>{label}:</span>
      <EditableText value={value} onChange={onChange} style={{ flex: 1, fontSize: "10px" }} />
      {hover && (
        <button onClick={onRemove} style={inlineRemoveBtn} title={`Remove ${label}`}>✕</button>
      )}
    </div>
  );
}

const xBtn = {
  background: "none", border: "none", cursor: "pointer",
  color: "#ef4444", fontSize: "11px", padding: "0 2px", lineHeight: 1, flexShrink: 0
};
const inlineRemoveBtn = {
  background: "#fee2e2", border: "1px solid #fca5a5", color: "#dc2626",
  borderRadius: "3px", padding: "0px 5px", fontSize: "9px", cursor: "pointer",
  fontWeight: "600", flexShrink: 0, lineHeight: "14px"
};
const addBtn = {
  background: "none", border: "1px dashed #93c5fd", color: "#2563eb",
  borderRadius: "3px", padding: "1px 6px", fontSize: "9px", cursor: "pointer"
};
const removeBtn = {
  background: "none", border: "1px dashed #fca5a5", color: "#dc2626",
  borderRadius: "3px", padding: "1px 6px", fontSize: "9px", cursor: "pointer"
};
const addSectionBtn = {
  background: "none", border: "1px dashed #86efac", color: "#16a34a",
  borderRadius: "3px", padding: "1px 8px", fontSize: "9px", cursor: "pointer", marginTop: "3px"
};
