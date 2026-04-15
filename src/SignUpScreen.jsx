export default function SignUpScreen({ onToggleMode }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Creando cuenta...");
  };

  return (
    <div className="bg-surface text-on-background min-h-full flex flex-col selection:bg-primary-container selection:text-on-primary-container">
      <main className="flex flex-1 w-full flex-col md:flex-row">
        {/* Left Side: Editorial Branding (Split Screen) */}
        <section className="hidden md:flex md:w-1/2 relative flex-col justify-between p-8 lg:p-16 overflow-hidden bg-on-background">
          <div className="absolute inset-0 z-0">
            <img
              className="w-full h-full object-cover opacity-60 mix-blend-luminosity"
              alt="Abstract deep blue and purple architectural forms with dramatic shadows and elegant lighting"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB8Os3ZFAm3iZLrAhWR9NnST-QUCpW215bj2WTctT7v0H8zxAr_Bqy0TDXI1E7Br6MexxtKRYb21Z2CaiI-I3z4VuGM8G_32m_teCjywiEyb82ue1ZC8yVPEh9Z2BIH5MDpGK_gm1naSBABXWkfnsaOXSsnp5NCTKLth2z7osCaE68gFxlQhZ6txKg3Wp2pwacU-_989bpSM53rmb5jbzJHj933wxKBiv-npKRrK49Wm3g2Yw18M8EbkJAve114wRIBFdvYHWT4PRQ"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-on-background/80 via-on-background/40 to-transparent"></div>
          </div>

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-xl">
              <span className="material-symbols-outlined text-3xl">auto_awesome</span>
            </div>
            <span className="text-2xl font-extrabold tracking-tighter text-surface-bright">ELBOR2i</span>
          </div>

          <div className="relative z-10 max-w-md">
            <h1 className="text-4xl lg:text-5xl 2xl:text-6xl font-extrabold text-surface-bright leading-tight mb-4 lg:mb-6">
              Planifica tu <span className="text-primary-fixed">ruta digital</span>
              <span> con precisión.</span>
            </h1>
            <p className="text-lg text-surface-variant font-medium leading-relaxed">
              Únete a una comunidad donde cada interacción es una pincelada en el lienzo de tu identidad profesional.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-4 text-outline-variant text-sm">
            <span>© 2026 Gestor Digital</span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
            <span>Arquitectura de alta privacidad</span>
          </div>
        </section>

        {/* Right Side: Sign-Up Form Area */}
        <section className="w-full md:w-1/2 bg-surface-container-low flex flex-col justify-center items-center p-6 md:p-8 lg:p-12 relative overflow-y-auto">
          <div className="md:hidden absolute top-8 left-8 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-3xl">auto_awesome</span>
            <span className="text-xl font-bold tracking-tight text-on-background">ELBOD2i</span>
          </div>

          <div className="w-full max-w-md space-y-6 lg:space-y-8 z-10 relative my-auto">
            <header className="space-y-1 lg:space-y-2">
              <h2 className="text-2xl lg:text-3xl font-extrabold text-on-background tracking-tight">Crear Cuenta</h2>
              <p className="text-on-surface-variant text-sm lg:text-base">Ingresa tus datos para comenzar el viaje.</p>
            </header>

            <form className="space-y-4 lg:space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface ml-1">Nombre</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">person</span>
                  </span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 lg:py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Nombre" type="text" required />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface ml-1">Apellido</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">person</span>
                  </span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 lg:py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Apellido" type="text" required />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface ml-1">Dirección</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">location_on</span>
                  </span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 lg:py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Dirección" type="text" required />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface ml-1">Celular</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">call</span>
                  </span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 lg:py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="+56 9" type="tel" required />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface ml-1">Email</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[20px]">mail</span>
                  </span>
                  <input className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 lg:py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="email@example.com" type="email" required />
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold py-4 rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all duration-200" type="submit">
                <span>Crear</span>
                <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </form>

            <div className="pt-6 border-t border-outline-variant/20 flex flex-col items-center gap-4">
              <button onClick={onToggleMode} className="flex items-center gap-2 text-primary font-bold hover:text-primary-dim transition-colors group bg-transparent border-none cursor-pointer">
                <span className="material-symbols-outlined text-[18px] group-hover:-translate-x-1 transition-transform">chevron_left</span>
                <span>Accede a tu cuenta</span>
              </button>
            </div>
          </div>

          <div className="md:hidden mt-auto pt-12 pb-16 text-outline-variant text-xs flex gap-4 relative z-10 w-full justify-center">
            <span>© 2024 ELBOD2i</span>
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </section>
      </main>

      {/* Bottom Navigation Shell (Mobile) */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 rounded-t-2xl bg-[#ffffff]/60 dark:bg-[#232c51]/60 backdrop-blur-md shadow-xl">
        <div className="flex justify-around items-center w-full px-8 pb-4 pt-2">
          <button onClick={onToggleMode} className="flex flex-col items-center justify-center text-[#505a81] px-4 py-1.5 hover:bg-[#efefff] dark:hover:bg-[#1a213d] transition-all duration-300 ease-in-out bg-transparent border-none">
            <span className="material-symbols-outlined">login</span>
            <span className="font-['Manrope'] text-[10px] font-medium">Login</span>
          </button>
          <button className="flex flex-col items-center justify-center bg-[#0058ba] text-white rounded-xl px-4 py-1.5 transition-all duration-300 ease-in-out border-none">
            <span className="material-symbols-outlined">person_add</span>
            <span className="font-['Manrope'] text-[10px] font-medium">Sign Up</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
