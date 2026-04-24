import { useState } from 'react';

export default function SignUpUpdatedScreen({ onToggleMode }) {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    direccion: '',
    celular: '',
    email: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Formulario Registro Usuario:', formData);
    onToggleMode('loginmfa'); // optionally go to loginmfa to show creation success
  };

  return (
    <>
<main className="flex min-h-[1024px] w-full" data-stitch-vh="min-h-[1024px]===min-h-screen">
{/* Left Side: Editorial Branding (Split Screen) */}
<section className="hidden md:flex md:w-1/2 relative flex-col justify-between p-12 overflow-hidden bg-on-background">
<div className="absolute inset-0 z-0">
<img className="w-full h-full object-cover opacity-60 mix-blend-luminosity" data-alt="Abstract deep blue and purple architectural forms with dramatic shadows and elegant lighting, premium editorial aesthetic" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB8Os3ZFAm3iZLrAhWR9NnST-QUCpW215bj2WTctT7v0H8zxAr_Bqy0TDXI1E7Br6MexxtKRYb21Z2CaiI-I3z4VuGM8G_32m_teCjywiEyb82ue1ZC8yVPEh9Z2BIH5MDpGK_gm1naSBABXWkfnsaOXSsnp5NCTKLth2z7osCaE68gFxlQhZ6txKg3Wp2pwacU-_989bpSM53rmb5jbzJHj933wxKBiv-npKRrK49Wm3g2Yw18M8EbkJAve114wRIBFdvYHWT4PRQ"/>
<div className="absolute inset-0 bg-gradient-to-br from-on-background/80 via-on-background/40 to-transparent"></div>
</div>
{/* Top Brand Logo */}
<div className="relative z-10 flex items-center gap-3">
<div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-xl">
<span className="material-symbols-outlined text-3xl" data-icon="auto_awesome">auto_awesome</span>
</div>
<span className="text-2xl font-extrabold tracking-tighter text-surface-bright">ELBOR2i</span>
</div>
{/* Narrative Content */}
<div className="relative z-10 max-w-md">
<h1 className="text-5xl font-extrabold text-surface-bright leading-tight mb-6">
                    Planifica tu <span className="text-primary-fixed" style={{fontSize: "3rem"}}>ruta digital</span><span className="" style={{fontSize: "3rem"}}> con precisión.</span></h1>
<p className="text-lg text-surface-variant font-medium leading-relaxed">
                    Únete a una comunidad donde cada interacción es una pincelada en el lienzo de tu identidad profesional.
                </p>
</div>
{/* Footer Branding Metadata */}
<div className="relative z-10 flex items-center gap-4 text-outline-variant text-sm">
<span className="">© 2026 Gestor Digital</span>
<span className="w-1 h-1 rounded-full bg-outline-variant"></span>
<span className="">Arquitectura de alta privacidad</span>
</div>
</section>
{/* Right Side: Sign-Up Form Area */}
<section className="w-full md:w-1/2 bg-surface-container-low flex flex-col justify-center items-center p-6 md:p-16 lg:p-24 relative">
{/* Mobile Brand Logo (Visible only on small screens) */}
<div className="md:hidden absolute top-8 left-8 flex items-center gap-2">
<span className="material-symbols-outlined text-primary text-3xl" data-icon="auto_awesome">auto_awesome</span>
<span className="text-xl font-bold tracking-tight text-on-background">ELBOD2i</span>
</div>
<div className="w-full max-w-md space-y-10">
<header className="space-y-2">
<h2 className="text-3xl font-extrabold text-on-background tracking-tight">Crear Cuenta</h2>
<p className="text-on-surface-variant text-base">Ingresa tus datos para comenzar el viaje.</p>
</header>
<form onSubmit={handleSubmit} className="space-y-6">
{/* Name Input */}
<div className="space-y-2">
<label className="text-sm font-semibold text-on-surface ml-1">Nombre</label>
<div className="relative group">
<span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]" data-icon="person">person</span>
</span>
<input name="nombre" value={formData.nombre} onChange={handleChange} className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Nombre" type="text"/>
</div>
</div><div className="space-y-2">
<label className="text-sm font-semibold text-on-surface ml-1">Apellido</label>
<div className="relative group">
<span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]" data-icon="person">person</span>
</span>
<input name="apellido" value={formData.apellido} onChange={handleChange} className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Apellido" type="text"/>
</div>
</div><div className="space-y-2">
<label className="text-sm font-semibold text-on-surface ml-1">Dirección</label>
<div className="relative group">
<span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]" data-icon="location_on">location_on</span>
</span>
<input name="direccion" value={formData.direccion} onChange={handleChange} className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="Dirección" type="text"/>
</div>
</div>
{/* Mobile Number Input */}
<div className="space-y-2">
<label className="text-sm font-semibold text-on-surface ml-1">Celular</label>
<div className="relative group">
<span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]" data-icon="call">call</span>
</span>
<input name="celular" value={formData.celular} onChange={handleChange} className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="+56 9" type="tel"/>
</div>
</div>
{/* Email Input */}
<div className="space-y-2">
<label className="text-sm font-semibold text-on-surface ml-1">Email</label>
<div className="relative group">
<span className="absolute inset-y-0 left-4 flex items-center text-on-surface-variant group-focus-within:text-primary transition-colors">
<span className="material-symbols-outlined text-[20px]" data-icon="mail">mail</span>
</span>
<input name="email" value={formData.email} onChange={handleChange} className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-4 pl-12 pr-4 text-on-background placeholder:text-outline focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none" placeholder="email@example.com" type="email"/>
</div>
</div>
{/* CTA Button */}
<button className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold py-4 rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 group hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all duration-200" type="submit">
<span className="">Crear</span>
<span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform" data-icon="arrow_forward">arrow_forward</span>
</button>
</form>
{/* Footer Link */}
<div className="pt-6 border-t border-outline-variant/20 flex flex-col items-center gap-4">
<a onClick={(e) => { e.preventDefault(); onToggleMode('loginmfa'); }} className="cursor-pointer flex items-center gap-2 text-primary font-bold hover:text-primary-dim transition-colors group">
<span className="material-symbols-outlined text-[18px] group-hover:-translate-x-1 transition-transform" data-icon="chevron_left">chevron_left</span>
<span className="">Login to your account</span>
</a>
</div>
</div>
{/* Responsive Mobile Branding Metadata */}
<div className="md:hidden mt-auto pt-12 text-outline-variant text-xs flex gap-4">
<span>© 2024 ELBOD2i</span>
<span>Privacy</span>
<span>Terms</span>
</div>
</section>
</main>
{/* Bottom Navigation Shell (Only for Mobile destination rule) */}
<nav className="md:hidden fixed bottom-0 w-full z-50 rounded-t-2xl bg-[#ffffff]/60 dark:bg-[#232c51]/60 backdrop-blur-md shadow-xl">
<div className="flex justify-around items-center w-full px-8 pb-4 pt-2">
<a onClick={(e) => { e.preventDefault(); onToggleMode('loginmfa'); }} className="cursor-pointer flex flex-col items-center justify-center text-[#505a81] px-4 py-1.5 hover:bg-[#efefff] dark:hover:bg-[#1a213d] transition-all duration-300 ease-in-out">
<span className="material-symbols-outlined" data-icon="login">login</span>
<span className="font-['Manrope'] text-[10px] font-medium">Login</span>
</a>
<a className="flex flex-col items-center justify-center bg-[#0058ba] text-white rounded-xl px-4 py-1.5 transition-all duration-300 ease-in-out" href="#">
<span className="material-symbols-outlined" data-icon="person_add">person_add</span>
<span className="font-['Manrope'] text-[10px] font-medium">Sign Up</span>
</a>
</div>
</nav>
    </>
  );
}
