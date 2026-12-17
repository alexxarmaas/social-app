export type StoryCar = {
  url: string;
  make: string;
  model: string;
  year: number;
  horsepower: number | null;
  username: string;
  photo: string | null;
  voting: boolean;
};

async function load(src: string) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  return image;
}

export async function makeStory(car: StoryCar, qr: SVGSVGElement) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const c = canvas.getContext("2d");
  if (!c) throw Error();
  const family =
    getComputedStyle(document.body)
      .getPropertyValue("--font-aeroblade")
      .trim() || "Arial";
  const [code, photo] = await Promise.all([
    load(
      "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(qr)),
    ),
    car.photo
      ? load(
          "/_next/image?url=" + encodeURIComponent(car.photo) + "&w=1200&q=90",
        )
          .catch(() => load(car.photo!))
          .catch(() => null)
      : null,
    document.fonts.load("52px " + family).catch(() => null),
  ]);
  const orange = "#ff791c";
  function label(
    text: string,
    y: number,
    size: number,
    width: number,
    color = "#fff",
    brand = false,
    x = 70,
  ) {
    if (!c) return;
    const font = brand ? family : "Arial, sans-serif";
    for (; size >= 23; size--) {
      c.font = (brand ? "400 " : "bold ") + size + "px " + font;
      if (c.measureText(text).width <= width) break;
    }
    c.fillStyle = color;
    c.fillText(text, x, y, width);
  }
  const bg = c.createLinearGradient(0, 0, 950, 1920);
  bg.addColorStop(0, "#26262b");
  bg.addColorStop(0.5, "#08090a");
  bg.addColorStop(1, "#181414");
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 1920);
  c.save();
  c.transform(1, 0, -0.55, 1, 0, 0);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i === 2 ? orange : "#ffffff22";
    c.fillRect(990 + i * 61, 0, 40, 360);
    c.fillRect(1030 + i * 61, 1730, 40, 220);
  }
  c.restore();
  label("Tramassso.", 276, 61, 720, "#fff", true);
  label("GARAGE    /    CANARIAS", 337, 29, 770, orange);
  c.save();
  c.beginPath();
  c.rect(0, 380, 1080, 678);
  c.clip();
  if (photo) {
    const scale = Math.min(1080 / photo.width, 678 / photo.height);
    const w = photo.width * scale,
      h = photo.height * scale;
    c.save();
    c.filter = "blur(38px) brightness(0.4)";
    c.drawImage(photo, -80, 300, 1240, 840);
    c.restore();
    c.drawImage(photo, (1080 - w) / 2, 380 + (678 - h) / 2, w, h);
  } else {
    c.fillStyle = "#ff791c";
    c.fillRect(0, 380, 1080, 678);
    c.fillStyle = "#111114";
    c.transform(1, 0, -0.55, 1, 0, 0);
    for (let i = 0; i < 20; i++) c.fillRect(1270 + i * 62, 380, 30, 678);
    c.resetTransform();
    label(String(car.year), 803, 260, 650, "#111114");
  }
  c.restore();
  c.fillStyle = orange;
  c.fillRect(0, 1058, 1080, 9);
  label(car.make.toUpperCase(), 1150, 47, 928, orange);
  const model = car.model.toUpperCase();
  c.font = "bold 56px Arial";
  if (c.measureText(model).width > 934) {
    const words = model.split(/\s+/);
    const split = words
      .slice(1)
      .map((_, i) => [
        words.slice(0, i + 1).join(" "),
        words.slice(i + 1).join(" "),
      ])
      .sort(
        (a, b) =>
          Math.abs(a[0].length - a[1].length) -
          Math.abs(b[0].length - b[1].length),
      )[0];
    const mid = Math.ceil(model.length / 2);
    const [first, second] = split ?? [model.slice(0, mid), model.slice(mid)];
    label(first, 1210, 49, 934);
    label(second, 1268, 49, 934);
  } else label(model, 1268, 96, 934);
  label(
    [car.year, car.horsepower && car.horsepower + " CV"]
      .filter(Boolean)
      .join("    /    "),
    1346,
    41,
    910,
    "#dedee1",
  );
  c.fillStyle = "#ffffff38";
  c.fillRect(70, 1400, 940, 2);
  label("@" + car.username, 1490, 49, 610);
  label(
    car.voting ? "Escanea y vota" : "Escanea y descubre",
    1570,
    44,
    610,
    orange,
  );
  label(
    car.voting ? "el coche de la semana" : "el proyecto completo",
    1622,
    40,
    610,
  );
  label("www.tramassso.com", 1700, 33, 610, "#bdbdc4");
  c.imageSmoothingEnabled = false;
  c.drawImage(code, 722, 1438, 288, 288);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject()), "image/png"),
  );
  return {
    file: new File([blob], "tramassso-garage.png", { type: blob.type }),
    missing: !!car.photo && !photo,
  };
}
