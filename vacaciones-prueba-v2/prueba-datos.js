// Datos de PRUEBA (solo en esta copia de pruebas, no va a la app de Omi):
// 13 semanas de horario antes del 23/11/2026 (24 ago – 22 nov) con vacaciones ya cogidas,
// algunos festivos cogidos y vacaciones planificadas para 2027. Nombres del equipo, turnos inventados.
function cargarPrueba() {
  const base = db.semanas["2026-11-23"] || {}, act = activas();
  const pat = (p) => {
    let r = (base[p.id] || []).map((c) => (c && c.t ? c : null));
    if (!r.length || r.every((c) => !c || c.t === "VAC")) r = ["9-5", "9-5", "9-5", "9-5", "9-5", "DESCANSO", "DESCANSO"].map((t) => ({ t, p: "" }));
    return r.map((c) => !c ? { t: "DESCANSO", p: "" } : c.t === "VAC" || c.t === "FESTIVO" ? { t: "9-5", p: "" } : { t: c.t, p: c.p || "" });
  };
  let lun = deYmd("2026-08-24"), w = 0;
  while (ymd(lun) < "2026-11-23") {
    const sem = {};
    for (const p of act) { const r = pat(p), s = (w * 3) % 7; sem[p.id] = r.map((_, d) => ({ ...r[(d + s) % 7] })); }
    db.semanas[ymd(lun)] = sem; lun = mas(lun, 7); w++;
  }
  const vac = (nombre, ini, n, plan) => { const p = act.find((x) => x.nombre === nombre); if (!p) return;
    for (let i = 0; i < n; i++) ponerFecha(p.id, mas(deYmd(ini), i), plan ? { t: "VAC", p: "", plan: 1 } : { t: "VAC", p: "" }); };
  // Ya cogidas
  [["Niño", "2026-08-31", 14], ["Edgar", "2026-10-05", 7], ["Anuar", "2026-09-14", 7], ["Celso", "2026-09-21", 14], ["Romy", "2026-10-26", 7],
   ["Ghizlane", "2026-09-07", 14], ["Regina", "2026-10-12", 7], ["Christine", "2026-08-24", 7], ["Erika", "2026-11-02", 7], ["Clark", "2026-09-28", 7],
   ["Kreshel", "2026-09-21", 7], ["Dante", "2026-11-09", 7], ["Janeen", "2026-08-24", 14], ["Siham", "2026-10-19", 7], ["Adriana", "2026-09-14", 14],
   ["Sergio Suazo", "2026-08-24", 7], ["Edward", "2026-10-12", 7], ["Gennie", "2026-09-28", 14]].forEach(([n, i, d]) => vac(n, i, d, false));
  // Planificadas (pedidas con tiempo)
  [["Edgar", "2026-12-21", 14], ["Romy", "2027-08-02", 14], ["Niño", "2027-07-19", 14], ["Ghizlane", "2027-03-22", 7], ["Celso", "2027-05-03", 7],
   ["Regina", "2027-08-16", 14], ["Dante", "2027-12-20", 7], ["Oumaima", "2026-12-28", 7], ["Alirya", "2027-01-11", 7]].forEach(([n, i, d]) => vac(n, i, d, true));
  // Festivos del calendario 2026 que caen en esas semanas, y unos cuantos «Festivo» cogidos
  const cf = cfgV(); db.vac = Object.assign(cf, { festivos: [...new Set([...cf.festivos, "2026-10-12", "2026-11-09", "2026-12-08", "2026-12-25"])].sort() });
  act.forEach((p, i) => { if (i % 3) return; const f = mas(deYmd("2026-09-02"), (i * 9) % 75), c = celdaFecha(p.id, f); if (c && c.t !== "VAC") ponerFecha(p.id, f, { t: "FESTIVO", p: "" }); });
  // Contratos de ejemplo: Alirya temporal (sep–nov) y Clark fijo que entró a mitad de agosto
  const al = act.find((x) => x.nombre === "Alirya"); if (al) Object.assign(al, { contrato: "temporal", alta: "2026-09-01", fin: "2026-11-30" });
  const cl = act.find((x) => x.nombre === "Clark"); if (cl) Object.assign(cl, { contrato: "fijo", alta: "2026-08-17", fin: null });
  guardar(); todo();
  toast("Datos de prueba cargados: 24 ago – 22 nov con vacaciones cogidas, y algunas planificadas para diciembre y 2027.");
}

// En la versión de prueba el módulo de vacaciones viene activado.
if (!modVac()) { db.modulos = Object.assign({}, db.modulos, { vac: true }); guardar(); todo(); }
