import * as THREE from "three";

export function buildCharacters(scene, ctx, quality) {
  const { mats, track } = ctx;

  // Shared primitive geometries across all characters (low draw calls / memory)
  const headGeo = track(new THREE.BoxGeometry(0.35, 0.35, 0.35));
  const hairGeo = track(new THREE.BoxGeometry(0.37, 0.11, 0.37));
  const capBrimGeo = track(new THREE.BoxGeometry(0.38, 0.04, 0.18));
  const torsoGeo = track(new THREE.BoxGeometry(0.46, 0.62, 0.25));
  const badgeGeo = track(new THREE.BoxGeometry(0.11, 0.06, 0.02));
  const armGeo = track(new THREE.BoxGeometry(0.13, 0.5, 0.13));
  const legGeo = track(new THREE.BoxGeometry(0.17, 0.52, 0.17));
  const shoeGeo = track(new THREE.BoxGeometry(0.18, 0.09, 0.24));
  const shadowGeo = track(new THREE.CircleGeometry(0.42, 16));

  const skinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.72 }),
  );
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 }),
  );
  const hairAltMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b2820, roughness: 0.82 }),
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 }),
  );
  const badgeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.35,
      metalness: 0.6,
    }),
  );

  const createCharacter = ({
    shirtColor,
    pantsColor,
    position,
    rotationY = 0,
    seated = false,
    hasCap = false,
    hasBadge = false,
    altHair = false,
    interactionType = null,
  }) => {
    const root = new THREE.Group();
    root.position.set(...position);
    root.rotation.y = rotationY;

    const shirtMat = track(
      new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.64 }),
    );
    const pantsMat = track(
      new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.76 }),
    );

    const blob = new THREE.Mesh(shadowGeo, mats.shadowBlob);
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.02;
    root.add(blob);

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = seated ? 0.42 : 0.6;
    root.add(bodyPivot);

    const torso = new THREE.Mesh(torsoGeo, shirtMat);
    torso.position.y = 0.31;
    torso.castShadow = quality.shadows;
    bodyPivot.add(torso);

    if (hasBadge) {
      const badge = new THREE.Mesh(badgeGeo, badgeMat);
      badge.position.set(-0.11, 0.44, 0.135);
      bodyPivot.add(badge);
    }

    const headPivot = new THREE.Group();
    headPivot.position.y = 0.66;
    bodyPivot.add(headPivot);

    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 0.18;
    head.castShadow = quality.shadows;

    const hair = new THREE.Mesh(hairGeo, altHair ? hairAltMat : hairMat);
    hair.position.y = 0.34;
    headPivot.add(head, hair);

    if (hasCap) {
      const brim = new THREE.Mesh(capBrimGeo, pantsMat);
      brim.position.set(0, 0.3, 0.2);
      headPivot.add(brim);
    }

    const makeArmPivot = (px) => {
      const pivot = new THREE.Group();
      pivot.position.set(px, 0.56, 0);
      const mesh = new THREE.Mesh(armGeo, shirtMat);
      mesh.position.y = -0.23;
      mesh.castShadow = quality.shadows;
      pivot.add(mesh);
      return pivot;
    };

    const makeLegPivot = (px) => {
      const pivot = new THREE.Group();
      pivot.position.set(px, 0.02, 0);
      const leg = new THREE.Mesh(legGeo, pantsMat);
      leg.position.y = -0.26;
      leg.castShadow = quality.shadows;
      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.53, 0.03);
      pivot.add(leg, shoe);
      return pivot;
    };

    const leftArmPivot = makeArmPivot(-0.31);
    const rightArmPivot = makeArmPivot(0.31);
    bodyPivot.add(leftArmPivot, rightArmPivot);

    const leftLegPivot = makeLegPivot(-0.12);
    const rightLegPivot = makeLegPivot(0.12);
    if (seated) {
      leftLegPivot.rotation.x = -Math.PI / 2.2;
      rightLegPivot.rotation.x = -Math.PI / 2.2;
      leftArmPivot.rotation.x = -0.55;
      rightArmPivot.rotation.x = -0.55;
    }
    bodyPivot.add(leftLegPivot, rightLegPivot);

    if (interactionType) {
      [torso, head].forEach((mesh) => {
        mesh.userData = { interactionType };
      });
    }

    scene.add(root);

    return {
      root,
      bodyPivot,
      headPivot,
      leftArmPivot,
      rightArmPivot,
      leftLegPivot,
      rightLegPivot,
      seated,
      standingY: 0.6,
      seatedY: 0.42,
      baseRotY: rotationY,
      // Smooth animation weights
      walkWeight: 0,
      walkPhase: 0,
      idlePhase: Math.random() * Math.PI * 2,
      speed: 0,
      sitBlend: seated ? 1 : 0,
      greetWeight: 0,
      waveWeight: 0,
    };
  };

  // Visitor Avatar (royal blue shirt, walks smoothly across zones)
  const visitor = createCharacter({
    shirtColor: 0x2563eb,
    pantsColor: 0x1e293b,
    position: [0, 0.12, 19.8],
    rotationY: Math.PI,
  });

  // Security Guard near entrance gate booth
  const guard = createCharacter({
    shirtColor: 0x0f172a,
    pantsColor: 0x111827,
    position: [-3.9, 0.16, 13.3],
    rotationY: 0.45,
    hasCap: true,
    hasBadge: true,
    interactionType: "gate",
  });

  // Receptionist seated behind reception desk
  const receptionist = createCharacter({
    shirtColor: 0x0f766e,
    pantsColor: 0x1f2937,
    position: [0.35, 0.16, 4.24],
    rotationY: 0,
    seated: true,
    altHair: true,
    interactionType: "reception",
  });

  // Office Employees (Workstations + Lounge)
  const employees = [
    createCharacter({
      shirtColor: 0x6366f1,
      pantsColor: 0x1e293b,
      position: [-9.8, 0.16, 3.0],
      rotationY: Math.PI,
      seated: true,
    }),
    createCharacter({
      shirtColor: 0x0284c7,
      pantsColor: 0x334155,
      position: [-6.2, 0.16, -1.7],
      rotationY: Math.PI,
      seated: true,
      altHair: true,
    }),
    createCharacter({
      shirtColor: 0x334155,
      pantsColor: 0x1e293b,
      position: [8.6, 0.25, -8.5],
      rotationY: 0,
      seated: true,
    }),
  ];

  return {
    visitor,
    guard,
    receptionist,
    employees,
    interactiveMeshes: [
      ...guard.bodyPivot.children.filter((c) => c.userData?.interactionType),
      ...receptionist.bodyPivot.children.filter((c) => c.userData?.interactionType),
    ],
  };
}
