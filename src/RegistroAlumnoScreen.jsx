import { useState } from 'react';

export default function RegistroAlumnoScreen({ onToggleMode }) {
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    rut: '',
    genero: '',
    fechaNacimiento: '',
    nacionalidad: '',
    telefono: '',
    correo: '',
    direccion: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Formulario Alumno enviado:', formData);
    // Aqui se integraria con la API
  };

  return (
    <>
      {/* Sidebar Navigation (Desktop) */}
      <aside className="hidden md:flex h-screen w-72 left-0 sticky bg-[#efefff] dark:bg-slate-900 flex-col py-8 z-50 shrink-0">
        <div className="px-8 mb-12">
          <h1 className="font-bold text-[#232c51] dark:text-white text-xl" style={{}}>CRUIS<span className="text-xl" style={{}}>E Pro</span></h1>
          <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wider" style={{}}>ADMINISTRACION ACADEMICA</p>
        </div>
        <nav className="flex-1 space-y-2">
          <a className="flex items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out" href="#" style={{}}>
            <span className="material-symbols-outlined" style={{}}>dashboard</span>
            <span className="text-sm font-manrope" style={{}}>General</span>
          </a>
          <a className="flex items-center gap-4 bg-[#ffffff] dark:bg-slate-800 text-[#0058ba] dark:text-blue-400 font-semibold rounded-r-full shadow-sm px-6 py-3 transition-all duration-300 ease-in-out" href="#" style={{}}>
            <span className="material-symbols-outlined" style={{}}>school</span>
            <span className="text-sm font-manrope" style={{}}>Registro Estudiante</span>
          </a>
          <a onClick={(e) => { e.preventDefault(); onToggleMode('registroApoderado'); }} className="flex cursor-pointer items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out" style={{}}>
            <span className="material-symbols-outlined" style={{}}>groups</span>
            <span className="text-sm font-manrope" style={{}}>Registro Apoderado</span>
          </a>
          <a className="flex items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out" href="#" style={{}}>
            <span className="material-symbols-outlined" style={{}}>description</span>
            <span className="text-sm font-manrope" style={{}}>Documentos</span>
          </a>
        </nav>
        <div className="px-6 mt-auto">
          <a onClick={(e) => { e.preventDefault(); onToggleMode('loginmfa'); }} className="cursor-pointer w-full bg-primary text-on-primary py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-primary/20" style={{}}>
            <span className="material-symbols-outlined text-lg" style={{}}>logout</span>
            <span className="text-sm" style={{}}>Cerrar Sesión</span>
          </a>
        </div>
      </aside>
      {/* Main Content Canvas */}
      <main className="flex-1 flex flex-col md:flex-row h-screen overflow-hidden bg-surface">
        {/* Left Side: Interactive Forms */}
        <section className="flex-1 h-full overflow-y-auto p-6 md:p-12 lg:p-16">
          <header className="mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3" style={{}}><span style={{ fontSize: "2.25rem", letterSpacing: "-0.025em" }} className="">Registro de Alumnos</span></h2>
            <p className="text-on-surface-variant text-lg" style={{}}>Por favor, completa la información requerida para el ingreso.</p>
          </header>
          <form onSubmit={handleSubmit} className="space-y-12">
            {/* Formulario: Datos del Alumno */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-2">
                <span className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-sm" style={{}}>person</span>
                </span>
                <h3 className="text-xl font-bold text-on-background" style={{}}>Datos del Alumno</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Nombre */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Nombre</label>
                  <input name="nombre" value={formData.nombre} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Nombre" type="text" />
                </div>
                {/* 2. Apellido Paterno */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Apellido Paterno</label>
                  <input name="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Paterno" type="text" />
                </div>
                {/* 3. Apellido Materno */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Apellido Materno</label>
                  <input name="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Materno" type="text" />
                </div>
                {/* 4. Rut */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Rut</label>
                  <input name="rut" value={formData.rut} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Rut" type="text" />
                </div>
                {/* 5. Genero */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Genero</label>
                  <select name="genero" value={formData.genero} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all">
                    <option disabled="" value="">Seleccione género</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                {/* 6. Fecha de Nacimiento */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Fecha de Nacimiento</label>
                  <input name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Fecha de Nacimiento" type="date" />
                </div>
                {/* 7. Nacionalidad */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Nacionalidad</label>
                  <input name="nacionalidad" value={formData.nacionalidad} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Nacionalidad" type="text" />
                </div>
                {/* 8. Telefono */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Telefono</label>
                  <input name="telefono" value={formData.telefono} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Teléfono" type="text" />
                </div>
                {/* 9. Correo */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Correo</label>
                  <input name="correo" value={formData.correo} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Correo" type="email" />
                </div>
                {/* 10. Direccion */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1" style={{}}>Direccion</label>
                  <input name="direccion" value={formData.direccion} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Dirección" type="text" />
                </div>
              </div>
            </div>
            {/* Footer Action */}
            <div className="flex flex-col items-center pt-10 pb-20">
              <button className="group relative inline-flex items-center justify-center px-12 py-4 font-bold text-white transition-all duration-200 bg-primary font-headline rounded-xl hover:opacity-90 active:scale-95 shadow-xl shadow-primary/30" type="submit" style={{}}>
                <span className="flex items-center gap-2" style={{}}>
                  Ingresar Alumno
                  <span className="material-symbols-outlined text-xl transition-transform group-hover:translate-x-1" style={{}}>arrow_forward</span>
                </span>
              </button>
              <p className="mt-4 text-sm text-on-surface-variant font-medium" style={{}}>Verifique que todos los datos sean correctos antes de proceder.</p>
            </div>
          </form>
        </section>
        {/* Right Side: Editorial Image/Info */}
        <section className="hidden lg:block w-1/3 h-full relative overflow-hidden bg-on-background shrink-0">
          <img alt="Modern high-end university library" className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-luminosity" src="https://lh3.googleusercontent.com/aida-public/AB6AXuATlcQcUv1acqumHML2M3iHCK9hM414baee0PJ0095qq6GoFESfRudCTonUAqpV6QOVNI7q-CKHjooP4mTZ3rZK9XlP5HneaIvzw8GeyRh0Zv_zl3mF1Mt8wBUwH0U8Ko0h2jCtHpnSBwURAMvi1LrIrAcE9SGiwLBVub2k4TISj0vx_ro2E7JiDy1w6fZqHjqXf0UTFnXWXwWEyUIem35vgT117I-dKK-VJuzp7HPH_wF06d4hmRxlN75TNNa65wmcTeM0bihmVtE" style={{}} />
          <div className="absolute inset-0 bg-gradient-to-t from-on-background via-on-background/20 to-transparent"></div>
        </section>
      </main>
      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#efefff] flex items-center justify-around px-4 border-t border-outline-variant/10 z-50">
        <button className="flex flex-col items-center justify-center text-[#505a81]" style={{}}>
          <span className="material-symbols-outlined text-2xl" style={{}}>dashboard</span>
          <span className="text-[10px] font-manrope font-medium" style={{}}>Panel</span>
        </button>
        <button className="flex flex-col items-center justify-center text-[#0058ba]" style={{}}>
          <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "&quot" }}>school</span>
          <span className="text-[10px] font-manrope font-bold" style={{}}>Registro</span>
        </button>
        <button className="flex flex-col items-center justify-center text-[#505a81]" style={{}}>
          <span className="material-symbols-outlined text-2xl" style={{}}>family_restroom</span>
          <span className="text-[10px] font-manrope font-medium" style={{}}>Familia</span>
        </button>
        <button className="flex flex-col items-center justify-center text-[#505a81]" style={{}}>
          <span className="material-symbols-outlined text-2xl" style={{}}>settings</span>
          <span className="text-[10px] font-manrope font-medium" style={{}}>Ajustes</span>
        </button>
      </nav>
    </>
  );
}
