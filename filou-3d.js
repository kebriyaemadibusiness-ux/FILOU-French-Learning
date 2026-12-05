/* Progressive 3D FILOU avatar. Original illustrated mascot remains the fallback. */
(async () => {
  const host = document.querySelector(".hero-mascot");
  if (!host || !("WebGLRenderingContext" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js");
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.15, 7.2);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(230, 230);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", "شخصیت سه‌بعدی متحرک فیلو، معلم زبان فرانسه");
    renderer.domElement.className = "filou-3d-canvas";
    host.appendChild(renderer.domElement);
    const group = new THREE.Group();
    scene.add(group);

    scene.add(new THREE.HemisphereLight(0xfff4df, 0x4d5ba0, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(4, 5, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0x9cc8ff, 18, 12);
    rim.position.set(-4, 1, 3);
    scene.add(rim);

    const mat = (color, roughness = 0.48, metalness = 0.02) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const blue = mat(0x7d9cff);
    const lightBlue = mat(0xb9ccff);
    const cream = mat(0xffe6c6);
    const dark = mat(0x1b2445, 0.25);
    const pink = mat(0xff9fae);
    const gold = mat(0xffc857, 0.32, 0.25);

    function sphere(parent, x, y, z, sx, sy, sz, material) {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      parent.add(mesh);
      return mesh;
    }
    const body = sphere(group, 0, -0.85, 0, 0.83, 0.92, 0.57, blue);
    body.rotation.z = -0.04;
    const head = new THREE.Group();
    group.add(head);
    head.position.y = 0.45;
    sphere(head, 0, 0, 0, 1.13, 1.05, 0.78, lightBlue);

    const earL = sphere(head, -0.86, 0.72, 0, 0.28, 0.57, 0.24, blue);
    earL.rotation.z = -0.42;
    const earR = sphere(head, 0.86, 0.72, 0, 0.28, 0.57, 0.24, blue);
    earR.rotation.z = 0.42;
    sphere(head, -0.86, 0.72, 0.18, 0.14, 0.36, 0.11, pink);
    sphere(head, 0.86, 0.72, 0.18, 0.14, 0.36, 0.11, pink);

    const eyeL = sphere(head, -0.39, 0.06, 0.68, 0.105, 0.15, 0.075, dark);
    const eyeR = sphere(head, 0.39, 0.06, 0.68, 0.105, 0.15, 0.075, dark);
    sphere(head, -0.42, 0.12, 0.75, 0.035, 0.045, 0.025, cream);
    sphere(head, 0.36, 0.12, 0.75, 0.035, 0.045, 0.025, cream);
    sphere(head, 0, -0.22, 0.76, 0.16, 0.12, 0.08, cream);
    sphere(head, 0, -0.16, 0.84, 0.07, 0.05, 0.045, dark);

    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.025, 8, 24, Math.PI),
      dark
    );
    mouth.position.set(0, -0.36, 0.79);
    mouth.rotation.z = Math.PI;
    head.add(mouth);

    const hat = new THREE.Group();
    head.add(hat);
    hat.position.set(0.05, 0.92, 0);
    const hatCap = sphere(hat, 0, 0.05, 0, 0.58, 0.19, 0.48, pink);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 48), gold);
    brim.position.y = -0.08;
    hat.add(brim);
    sphere(hat, 0.22, 0.15, 0.2, 0.1, 0.1, 0.1, cream);

    const armL = sphere(group, -0.92, -0.75, 0.04, 0.22, 0.58, 0.22, blue);
    const armR = sphere(group, 0.92, -0.75, 0.04, 0.22, 0.58, 0.22, blue);
    armL.rotation.z = -0.52;
    armR.rotation.z = 0.52;
    sphere(group, -0.98, -1.22, 0.13, 0.25, 0.22, 0.25, cream);
    sphere(group, 0.98, -1.22, 0.13, 0.25, 0.22, 0.25, cream);

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), gold);
    star.position.set(1.35, 1.15, 0.2);
    group.add(star);
    star.visible = false;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.13, 12, 40), mat(0xe74b63));
    scarf.position.set(0, -0.34, 0.02);
    scarf.rotation.x = Math.PI / 2;
    scarf.visible = false;
    group.add(scarf);
    window.addEventListener("filou:cosmetic", event => {
      const item = event.detail;
      hatCap.material.color.set(item === "crown" ? 0xffc857 : item === "royal" ? 0x7d9cff : 0xff9fae);
      brim.material.color.set(item === "crown" ? 0xffd700 : 0xffc857);
      scarf.visible = item === "scarf";
      star.visible = item === "star";
      body.material.color.set(item === "royal" ? 0x536dfe : 0x7d9cff);
    });

    const resize = () => {
      const width = Math.max(140, host.clientWidth || 210);
      const height = Math.max(160, host.clientHeight || 220);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    let frame = 0;
    const tick = () => {
      frame += 0.016;
      group.position.y = Math.sin(frame * 1.5) * 0.08;
      group.rotation.y = Math.sin(frame * 0.65) * 0.16;
      head.rotation.z = Math.sin(frame * 1.2) * 0.035;
      armL.rotation.z = -0.52 + Math.sin(frame * 1.5) * 0.08;
      armR.rotation.z = 0.52 - Math.sin(frame * 1.5) * 0.08;
      star.rotation.y += 0.018;
      const talking = window.speechSynthesis?.speaking;
      mouth.scale.y = talking ? 1 + Math.abs(Math.sin(frame * 15)) * 1.8 : 1;
      const blink = Math.sin(frame * 0.7) > 0.996;
      eyeL.scale.y = eyeR.scale.y = blink ? 0.025 : 0.15;
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    };
    tick();
    const fallback = host.querySelector("img");
    if (fallback) fallback.style.opacity = "0";
    host.classList.add("filou-3d-ready");
  } catch (error) {
    console.info("FILOU 3D avatar fallback active", error);
  }
})();
