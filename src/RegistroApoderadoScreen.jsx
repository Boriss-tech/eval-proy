import { useState } from 'react';

export default function RegistroApoderadoScreen({ onToggleMode }) {
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    parentesco: '',
    rut: '',
    genero: '',
    fechaNacimiento: '',
    telefono: '',
    correo: ''
  });
  const [viveConAlumno, setViveConAlumno] = useState('No');
  const [direccion, setDireccion] = useState('');
  const [poseeDiscapacidad, setPoseeDiscapacidad] = useState('No');
  const [discapacidad, setDiscapacidad] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Formulario Apoderado enviado:', { ...formData, viveConAlumno, direccion, poseeDiscapacidad, discapacidad });
  };

  return (
    <>
      {/* Sidebar Navigation (Shared Component) */}
      <aside className="hidden md:flex h-screen w-72 left-0 sticky bg-[#efefff] dark:bg-slate-900 flex-col py-8 z-50">
        <div className="px-8 mb-12">
          <h1 className="font-bold text-[#232c51] dark:text-white text-xl">CRUISE Pro</h1>
          <p className="text-xs text-on-surface-variant font-medium uppercase tracking-wider">ADMINISTRACION ACADEMICA</p>
        </div>
        <nav className="flex-1 space-y-2">
          <a className="flex items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out" href="#">
            <span className="material-symbols-outlined">dashboard</span>
            <span className="text-sm font-manrope">General</span>
          </a>
          <a onClick={(e) => { e.preventDefault(); onToggleMode('registroAlumno'); }} className="flex cursor-pointer items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out">
            <span className="material-symbols-outlined">school</span>
            <span className="text-sm font-manrope">Registro Estudiante</span>
          </a>
          <a className="flex cursor-pointer items-center gap-4 bg-[#ffffff] dark:bg-slate-800 text-[#0058ba] dark:text-blue-400 font-semibold rounded-r-full shadow-sm px-6 py-3 transition-all duration-300 ease-in-out" href="#">
            <span className="material-symbols-outlined">family_restroom</span>
            <span className="text-sm font-manrope">Registro Apoderado</span>
          </a>
          <a className="flex cursor-pointer items-center gap-4 text-[#505a81] dark:text-slate-400 px-6 py-3 hover:bg-[#d5dbff]/50 dark:hover:bg-slate-800/50 transition-all duration-300 ease-in-out" href="#">
            <span className="material-symbols-outlined">description</span>
            <span className="text-sm font-manrope">Documentos</span>
          </a>
        </nav>
        <div className="px-6 mt-auto">
          <button onClick={() => onToggleMode('loginmfa')} className="w-full bg-primary text-on-primary py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-primary/20"><span className="material-symbols-outlined text-lg">logout</span><span className="text-sm">Cerrar sesión</span></button>
        </div>
      </aside>
      {/* Main Content Canvas */}
      <main className="flex-1 flex flex-col md:flex-row h-screen overflow-hidden">
        {/* Left Side: Interactive Forms */}
        <section className="flex-1 h-full overflow-y-auto bg-surface p-6 md:p-12 lg:p-16 hide-scrollbar">
          <header className="mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-on-background tracking-tight mb-3">Registro de Apoderado</h2>
            <p className="text-on-surface-variant text-lg">Por favor, completa la información requerida para el ingreso.</p>
          </header>
          <form onSubmit={handleSubmit} className="space-y-12">
            {/* Section: Datos del Apoderado */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-2">
                <span className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-sm">person</span>
                </span>
                <h3 className="text-xl font-bold text-on-background">Datos del Apoderado</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Nombre</label>
                  <input name="nombre" value={formData.nombre} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Nombre" type="text" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Paterno</label>
                  <input name="apellidoPaterno" value={formData.apellidoPaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Paterno" type="text" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Apellido Materno</label>
                  <input name="apellidoMaterno" value={formData.apellidoMaterno} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Apellido Materno" type="text" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Parentesco</label>
                  <input name="parentesco" value={formData.parentesco} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Parentesco" type="text" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Rut</label>
                  <input name="rut" value={formData.rut} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Rut" type="text" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Genero</label>
                  <select name="genero" value={formData.genero} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all">
                    <option disabled="" value="">Seleccione Genero</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Fecha de Nacimiento</label>
                  <input name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all" type="date" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Teléfono</label>
                  <input name="telefono" value={formData.telefono} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Telefono" type="text" />
                </div>
                <div className="col-span-full space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Correo Electrónico</label>
                  <input name="correo" value={formData.correo} onChange={handleChange} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Correo" type="email" />
                </div>
              </div>
            </div>
            {/* Section: Información Adicional */}
            <div className="space-y-6 pt-6">
              <div className="flex items-center gap-3 pb-2">
                <span className="w-8 h-8 rounded-lg bg-secondary-container flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-sm">info</span>
                </span>
                <h3 className="text-xl font-bold text-on-background">Información Adicional</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">¿Vive con el alumno?</label>
                  <select value={viveConAlumno} onChange={(e) => setViveConAlumno(e.target.value)} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all" id="viveConAlumno">
                    <option value="Si">Si</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
              {/* Conditional Field: Direccion de Residencia */}
              {viveConAlumno === 'Si' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2" id="direccionWrapper">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Dirección de Residencia</label>
                  <input value={direccion} onChange={(e) => setDireccion(e.target.value)} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Dirección de Residencia" type="text" />
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">¿Su pupilo posee alguna discapacidad?</label>
                  <select value={poseeDiscapacidad} onChange={(e) => setPoseeDiscapacidad(e.target.value)} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all" id="poseeDiscapacidad">
                    <option value="Si">Si</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
              {/* Conditional Field: Discapacidad */}
              {poseeDiscapacidad === 'Si' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2" id="discapacidadWrapper">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Detalle de Discapacidad</label>
                  <textarea value={discapacidad} onChange={(e) => setDiscapacidad(e.target.value)} className="w-full bg-surface-container-lowest border-outline-variant/40 rounded-xl px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-outline-variant" placeholder="Detalle de Discapacidad" rows="3"></textarea>
                </div>
              )}
            </div>
            {/* Footer Action */}
            <div className="flex flex-col items-center pt-10 pb-20">
              <button className="group relative inline-flex items-center justify-center px-12 py-4 font-bold text-white transition-all duration-200 bg-primary font-headline rounded-xl hover:opacity-90 active:scale-95 shadow-xl shadow-primary/30" type="submit">
                <span className="flex items-center gap-2">
                  Ingresar Apoderado
                  <span className="material-symbols-outlined text-xl transition-transform group-hover:translate-x-1">arrow_forward</span>
                </span>
              </button>
              <p className="mt-4 text-sm text-on-surface-variant font-medium">Verifique que todos los datos sean correctos antes de proceder.</p>
            </div>
          </form>
        </section>
        {/* Right Side: Editorial Image/Info */}
        <section className="hidden lg:block w-1/3 h-full relative overflow-hidden bg-on-background">
          <img className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-luminosity" src="https://lh3.googleusercontent.com/aida-public/AB6AXuATlcQcUv1acqumHML2M3iHCK9hM414baee0PJ0095qq6GoFESfRudCTonUAqpV6QOVNI7q-CKHjooP4mTZ3rZK9XlP5HneaIvzw8GeyRh0Zv_zl3mF1Mt8wBUwH0U8Ko0h2jCtHpnSBwURAMvi1LrIrAcE9SGiwLBVub2k4TISj0vx_ro2E7JiDy1w6fZqHjqXf0UTFnXWXwWEyUIem35vgT117I-dKK-VJuzp7HPH_wF06d4hmRxlN75TNNa65wmcTeM0bihmVtE" />
          <div className="absolute inset-0 bg-gradient-to-t from-on-background via-on-background/20 to-transparent"></div>
          <div className="absolute bottom-0 left-0 p-12 w-full">
          </div>
        </section>
      </main>
    </>
  );
}
