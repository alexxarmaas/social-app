import { buildPremiumMetadata } from "@/app/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildPremiumMetadata({ title: "Privacidad y cookies", description: "Información sobre privacidad, cuentas, garajes y anuncios de Tramassso.", path: "/privacidad" });

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-16 text-zinc-300">
      <h1 className="text-4xl font-black uppercase text-white">Privacidad y cookies</h1>
      <div className="mt-8 space-y-6 text-sm leading-7">
        <p>Tramassso trata los datos que facilitas al registrarte (alias, nombre, correo y contraseña protegida mediante hash) para administrar tu cuenta y ofrecerte un garaje digital gratuito. El alias, el nombre que indiques, la descripcion y los vehiculos que publiques pueden mostrarse de forma publica.</p>
        <p>Las fotografias que subas se almacenan a traves de Cloudinary. No publiques matriculas visibles, ubicaciones privadas, rostros de terceros sin permiso ni documentacion personal. Puedes modificar o eliminar tus fichas desde tu garaje.</p>
        <p>Para eventos podemos solicitar nombre, correo, telefono, vehiculo y numero de acompañantes, con la finalidad de gestionar solicitudes de participacion y aforo. Cuando la inscripcion la gestione otro organizador, el enlace externo se identificara como tal.</p>
        <p>Google AdSense puede utilizar identificadores para mostrar y medir publicidad. En España y el EEE las preferencias de consentimiento para las finalidades que lo requieren se gestionan mediante la plataforma de consentimiento configurada para el sitio. Puedes rechazar la publicidad personalizada sin perder acceso a las funciones gratuitas.</p>
        <p>Si activas las notificaciones web, almacenamos la dirección técnica y claves de suscripción del navegador asociadas a tu cuenta para gestionar la entrega. Puedes desactivarlas desde Notificaciones o revocar el permiso del navegador. Los avisos de prueba no contienen datos personales de tu perfil.</p>
        <p>Si se habilita la medición propia de colaboradores, se contabilizan de forma agregada las apariciones visibles y los clics salientes por colaborador, día y sección. Este contador no guarda identificadores de usuario, direcciones IP, cookies ni historial individual. Respeta las señales Do Not Track y Global Privacy Control. Los datos no identifican visitantes únicos.</p>
        <p>Al publicar tu escaparate, la ficha comercial, sus datos de contacto y los productos visibles se hacen públicos y pueden aparecer en buscadores. Contamos visitas y clics en WhatsApp por página y día de forma agregada. Abrir WhatsApp no envía el mensaje automáticamente.</p>
        <p>En el mercadillo, los anuncios aprobados muestran el alias del vendedor y los datos del artículo. Si denuncias un anuncio desde tu cuenta, guardamos el motivo, la fecha y el vínculo con tu cuenta para evitar duplicados. El vendedor no ve quién denuncia. El registro se elimina al borrar la cuenta denunciante o el anuncio. Las consultas y respuestas se reservan al comprador y vendedor correspondientes. No publiques teléfonos, correos, direcciones particulares ni documentación personal en el anuncio. Las fotografías subidas se alojan en Cloudinary. Puedes retirar tus anuncios y solicitar la supresión de tus datos a través del contacto de privacidad.</p>
        <p>Los productos y servicios que guardes en el catálogo son privados y están vinculados a tu cuenta. Puedes quitarlos desde Mis guardados. Si se elimina la ficha o tu cuenta, se borra esa asociación.</p>
        <p>Los favoritos del Garage, cuando estén habilitados, se guardan asociados a tu cuenta y son privados. Puedes retirar un favorito desde tu colección; se elimina también si se borra el vehículo o tu cuenta.</p>
        <p>Las votaciones semanales del Garage, cuando estén habilitadas, vinculan un voto por cuenta a un proyecto y semana. Solo mostramos recuentos agregados, no la identidad de quienes votan. Puedes cambiar o retirar tu voto durante la semana.</p>
        <p>Los proveedores de infraestructura, alojamiento, bases de datos e imagenes pueden tratar datos tecnicos necesarios para prestar el servicio. No vendemos datos personales.</p>
        <p>Puedes eliminar tu cuenta desde Mi cuenta con tu contraseña actual. Las cuentas con permisos especiales, imágenes, inscripciones o proyectos vinculados necesitan una revisión previa. Para solicitar la baja asistida, el acceso o la rectificación de datos, escribe a partnerships@tramassso.com.</p>
        <p>Antes de abrir el registro al publico, Tramassso debe completar y verificar la informacion legal del responsable del tratamiento, plazos de conservacion y proveedores aplicables.</p>
      </div>
    </main>
  );
}
