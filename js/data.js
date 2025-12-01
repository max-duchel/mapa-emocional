// js/data.js
// Cada "place" es un punto clicable en el mapa con su propia galería.
// Rutas de imágenes siguiendo tu estructura de carpetas:
//
// assets/
//   img/
//     marruecos/
//       marrakesh-1.jpg
//       marrakesh-2.jpg
//       ...
//       ouzoud-1.jpg
//       ouzoud-2.jpg
//       ...
//       essaouira-1.jpg
//       essaouira-2.jpg
//       ...

const PLACES = [
    {
        id: "marrakesh",
        group: "Marruecos", // 👈 nombre del grupo que se verá en la lista
        title: "Marrakesh",
        label: "Marrakesh, Marruecos",
        coords: [31.6295, -7.9811],
        description:
            "El caos bonito, los colores, el olor a especias… y tú a mi lado en medio de todo.",
        images: [
            "assets/img/marruecos/marrakesh-1.jpg",
            "assets/img/marruecos/marrakesh-2.jpg",
            "assets/img/marruecos/marrakesh-3.jpg",
            "assets/img/marruecos/marrakesh-4.jpg",
            "assets/img/marruecos/marrakesh-5.jpg",
            "assets/img/marruecos/marrakesh-6.jpg",
            "assets/img/marruecos/marrakesh-7.jpg",
            "assets/img/marruecos/marrakesh-8.jpg"
            // puedes añadir más: marrakesh-3.jpg, etc.
        ]
    },
    {
        id: "ouzoud",
        group: "Marruecos",
        title: "Ouzoud",
        label: "Cascadas de Ouzoud, Marruecos",
        coords: [32.0153, -6.7274],
        description:
            "El sonido del agua, los monos, y esa sensación de estar muy lejos pero muy en casa contigo.",
        images: [
            "assets/img/marruecos/ouzoud-1.jpg",
            "assets/img/marruecos/ouzoud-2.jpg",
            "assets/img/marruecos/ouzoud-3.jpg",
            "assets/img/marruecos/ouzoud-4.mp4",
            "assets/img/marruecos/ouzoud-5.jpg",
            "assets/img/marruecos/ouzoud-6.jpg"
            // cuando tengas más, los añades aquí
            // "assets/img/marruecos/ouzoud-2.jpg",
            // ...
        ]
    },
    {
        id: "essaouira",
        group: "Marruecos",
        title: "Essaouira",
        label: "Essaouira, Marruecos",
        coords: [31.5085, -9.7595],
        description:
            "El viento, el mar y las murallas. Una de esas ciudades que se te quedan pegadas a la piel.",
        images: [
            "assets/img/marruecos/essaouira-1.jpg",
            "assets/img/marruecos/essaouira-2.jpg",
            "assets/img/marruecos/essaouira-3.jpg",
            "assets/img/marruecos/essaouira-4.jpg"
            // "assets/img/marruecos/essaouira-2.jpg"
        ]
    }

    // Más adelante puedes ir añadiendo otros grupos:
    //
    // {
    //   id: "galicia-lugar1",
    //   group: "Galicia",        // 👈 saldrá como encabezado en la lista
    //   title: "A Coruña",
    //   label: "A Coruña, Galicia",
    //   coords: [43.3623, -8.4115],
    //   description: "Texto bonito aquí.",
    //   images: [
    //     "assets/img/galicia/coruna-1.jpg",
    //     "assets/img/galicia/coruna-2.jpg"
    //   ]
    // },
    // {
    //   id: "asturias-lugar1",
    //   group: "Asturias",
    //   title: "Oviedo",
    //   label: "Oviedo, Asturias",
    //   coords: [43.3614, -5.8593],
    //   description: "Otro texto bonito.",
    //   images: [
    //     "assets/img/asturias/oviedo-1.jpg"
    //   ]
    // },
];
