// ==========================================================================
// KODE NEXUS — PHYSICS DRAFT CONTENT
// JEE Physics (Class 11 + 12) — Mechanics first.
// Draft file: ids are regenerated at merge (no id field on mkQ).
// ==========================================================================

const mkQ = (q, options, correct, explanation, opts = {}) => ({
  q, options, correct, explanation,
  code: opts.code || null,
  difficulty: opts.difficulty || 'medium',
});

export const PHYSICS_DRAFT = {
  id: 'physics', name: 'Physics', icon: 'bolt', accent: 'violet',
  tagline: 'Kinematics · Laws of motion · Work & energy',
  description: 'Mechanics first — the equations of motion, forces, and energy that anchor every JEE Physics section.',
  chapters: [
    {
      id: 'kinematics', name: 'Kinematics',
      topics: [
        {
          id: 'motion-straight-line', name: 'Motion in a Straight Line', questions: [
            mkQ('A car accelerates uniformly from rest and reaches a speed of 20 m/s in 5 s. What is its acceleration?', ['2 m/s²', '4 m/s²', '5 m/s²', '10 m/s²'], 1, 'Use the first equation of motion, v = u + at, with u = 0, v = 20 m/s and t = 5 s. Rearranging gives a = (v - u)/t = (20 - 0)/5 = 4 m/s². The acceleration is constant because the motion is uniformly accelerated.', { difficulty: 'easy' }),
            mkQ('A stone is dropped from rest. Neglecting air resistance, how far does it fall in the first 2 s? (Take g = 10 m/s²)', ['10 m', '15 m', '40 m', '20 m'], 3, 'For free fall from rest, s = (1/2)gt². Substituting g = 10 m/s² and t = 2 s gives s = (1/2)(10)(2²) = (1/2)(10)(4) = 20 m. The body falls 20 m in the first two seconds.', { difficulty: 'easy' }),
            mkQ('A ball is thrown vertically upward with a speed of 30 m/s. What is the maximum height it reaches? (Take g = 10 m/s²)', ['45 m', '30 m', '60 m', '90 m'], 0, 'At maximum height the final velocity is zero, so use v² = u² - 2gh with u = 30 m/s and v = 0. This gives 0 = 900 - 20h, hence h = 900/20 = 45 m. As a check, the ascent time is u/g = 3 s and s = ut - (1/2)gt² = 30(3) - 5(9) = 90 - 45 = 45 m.', { difficulty: 'medium' }),
            mkQ('A particle moving with uniform acceleration covers 24 m in the 4th second and 32 m in the 6th second of its motion. What is its acceleration?', ['2 m/s²', '4 m/s²', '1 m/s²', '6 m/s²'], 1, 'The distance covered in the nth second is s_n = u + (a/2)(2n - 1). For the 4th second, u + (7a/2) = 24; for the 6th second, u + (11a/2) = 32. Subtracting the first equation from the second gives 2a = 8, so a = 4 m/s².', { difficulty: 'medium' }),
            mkQ('A ball thrown vertically upward passes a window 10 m high in 0.5 s. What is its speed as it reaches the bottom of the window? (Take g = 10 m/s²)', ['20 m/s', '17.5 m/s', '22.5 m/s', '25 m/s'], 2, 'During the 0.5 s the ball rises 10 m, so s = ut - (1/2)gt² with s = 10 m and t = 0.5 s. Substituting: 10 = 0.5u - (1/2)(10)(0.25) = 0.5u - 1.25, giving 0.5u = 11.25 and u = 22.5 m/s. This is the speed at the bottom edge of the window.', { difficulty: 'hard' }),
            mkQ('Car A starts from rest with uniform acceleration 1 m/s². At the same instant car B passes the starting point at a steady 10 m/s along the same straight line. When does A catch up with B?', ['10 s', '15 s', '25 s', '20 s'], 3, 'Car A travels s_A = (1/2)(1)t² = t²/2, while car B travels s_B = 10t. Setting them equal gives t²/2 = 10t, or t(t - 20) = 0. The non-zero solution is t = 20 s, at which point A has reached 20 m/s and both cars have covered 200 m.', { difficulty: 'hard' }),
          ],
        },
        {
          id: 'projectile-motion', name: 'Projectile Motion', questions: [
            mkQ('A projectile is launched at 20 m/s at 30° to the horizontal. How long is it in the air? (Take g = 10 m/s²)', ['1 s', '2 s', '3 s', '4 s'], 1, 'The time of flight is T = 2u sinθ/g. With u = 20 m/s, θ = 30° and g = 10 m/s², T = 2(20)(0.5)/10 = 2 s. The vertical launch component is u sinθ = 10 m/s, so the total airtime is 2(10)/10 = 2 s.', { difficulty: 'easy' }),
            mkQ('A projectile is fired at 20 m/s at 45° to the horizontal. What is its horizontal range? (Take g = 10 m/s²)', ['20 m', '30 m', '40 m', '80 m'], 2, 'The range is R = u² sin(2θ)/g. Here u = 20 m/s and θ = 45°, so sin(2θ) = sin 90° = 1, giving R = 400/10 = 40 m. For a fixed launch speed the range is maximum at 45°.', { difficulty: 'easy' }),
            mkQ('A projectile is launched at 20 m/s at 60° to the horizontal. What is its maximum height? (Take g = 10 m/s²)', ['10 m', '15 m', '20 m', '30 m'], 1, 'Maximum height is H = u² sin²θ/(2g). With u = 20 m/s and θ = 60°, sin 60° = √3/2, so sin²θ = 3/4. Then H = 400(3/4)/20 = 300/20 = 15 m.', { difficulty: 'medium' }),
            mkQ('Two projectiles are launched with the same speed at angles 30° and 60° to the horizontal. What is the ratio of their ranges, R30 : R60?', ['1 : 2', '√3 : 2', '2 : √3', '1 : 1'], 3, 'The range is R = u² sin(2θ)/g. For the same launch speed, R30 ∝ sin 60° = √3/2 and R60 ∝ sin 120° = √3/2. The two ranges are equal, so R30 : R60 = 1 : 1; complementary angles always give the same range.', { difficulty: 'medium' }),
            mkQ('A projectile has a horizontal range of 80 m and a time of flight of 4 s. What is its initial speed? (Take g = 10 m/s²)', ['20 m/s', '40 m/s', '20√2 m/s', '10√2 m/s'], 2, 'The range gives u cosθ = R/T = 80/4 = 20 m/s, while the time of flight gives u sinθ = gT/2 = 10(4)/2 = 20 m/s. The launch speed is u = √[(u cosθ)² + (u sinθ)²] = √(400 + 400) = 20√2 ≈ 28.3 m/s.', { difficulty: 'hard' }),
            mkQ('A stone is thrown horizontally at 20 m/s from the top of a tower 80 m high. How far from the foot of the tower does it land? (Take g = 10 m/s²)', ['40 m', '60 m', '80 m', '160 m'], 2, 'The vertical fall time comes from h = (1/2)gt²: 80 = 5t², so t = 4 s. In that time the horizontal motion carries the stone d = 20 × 4 = 80 m. The horizontal velocity stays constant at 20 m/s, so the landing point is 80 m from the tower base.', { difficulty: 'hard' }),
          ],
        },
      ],
    },
    {
      id: 'laws-of-motion', name: 'Laws of Motion',
      topics: [
        {
          id: 'newtons-laws-fbd', name: 'Newton\'s Laws & Free-body Diagrams', questions: [
            mkQ('A net force of 20 N acts on a body of mass 4 kg. What is its acceleration?', ['4 m/s²', '5 m/s²', '10 m/s²', '20 m/s²'], 1, 'Newton\'s second law, F = ma, gives a = F/m = 20/4 = 5 m/s². The acceleration is in the direction of the net force.', { difficulty: 'easy' }),
            mkQ('A block of mass 5 kg rests on a horizontal table. What is the normal reaction force from the table? (Take g = 10 m/s²)', ['5 N', '10 N', '25 N', '50 N'], 3, 'Since the block is in vertical equilibrium, the normal force balances its weight: N = mg = 5 × 10 = 50 N. The normal force is a contact reaction acting perpendicular to the table surface.', { difficulty: 'easy' }),
            mkQ('Two blocks of masses 2 kg and 3 kg are in contact on a frictionless horizontal surface. A force of 20 N is applied to the 2 kg block, pushing both. What is the contact force between them?', ['8 N', '10 N', '12 N', '16 N'], 2, 'Treat the two blocks as one system: a = F/(m1 + m2) = 20/5 = 4 m/s². The contact force is what accelerates the 3 kg block alone, so F_c = m2 × a = 3 × 4 = 12 N.', { difficulty: 'medium' }),
            mkQ('A block slides down a frictionless incline that makes 30° with the horizontal. What is its acceleration? (Take g = 10 m/s²)', ['2.5 m/s²', '5 m/s²', '10 m/s²', '5√3 m/s²'], 1, 'On a frictionless incline only the component of gravity along the plane acts: a = g sinθ = 10 × sin 30° = 10 × 0.5 = 5 m/s². The normal force cancels the perpendicular component of gravity, so it does not affect the acceleration.', { difficulty: 'medium' }),
            mkQ('A man of mass 60 kg stands on a weighing scale inside an elevator moving upward with an acceleration of 2 m/s². What does the scale read? (Take g = 10 m/s²)', ['480 N', '600 N', '720 N', '840 N'], 2, 'The scale reads the normal reaction, N = m(g + a) for upward acceleration. Substituting m = 60 kg, g = 10 m/s² and a = 2 m/s² gives N = 60(10 + 2) = 720 N. This apparent weight exceeds the true weight of 600 N because the floor must push harder to accelerate the man upward.', { difficulty: 'hard' }),
            mkQ('Three blocks of masses 1 kg, 2 kg and 3 kg are connected in a row by strings and pulled by a horizontal force of 18 N on a frictionless surface. What is the tension in the string between the 2 kg and 3 kg blocks?', ['9 N', '6 N', '12 N', '3 N'], 0, 'All three blocks share the same acceleration a = F/M = 18/6 = 3 m/s². The string between the 2 kg and 3 kg blocks pulls only the 3 kg block, so T = 3 × 3 = 9 N. As a check, the tension between the 1 kg and 2 kg blocks is (2 + 3) × 3 = 15 N, and for the 1 kg block 15 + 3 = 18 N, the applied force.', { difficulty: 'hard' }),
          ],
        },
        {
          id: 'friction', name: 'Friction', questions: [
            mkQ('A block of mass 2 kg rests on a horizontal surface. If the coefficient of static friction is 0.6, what is the limiting (maximum static) friction? (Take g = 10 m/s²)', ['6 N', '10 N', '20 N', '12 N'], 3, 'Limiting friction is f_max = μs × N, with N = mg = 2 × 10 = 20 N. Hence f_max = 0.6 × 20 = 12 N. This is the largest horizontal force the surface can resist before the block starts to slide.', { difficulty: 'easy' }),
            mkQ('A block of mass 5 kg is pulled by a horizontal force of 20 N. The coefficients of static and kinetic friction are 0.5 and 0.3 respectively. What is the friction force acting on the block? (Take g = 10 m/s²)', ['25 N', '20 N', '15 N', '50 N'], 1, 'The normal force is N = 50 N, so the limiting friction is μs × N = 0.5 × 50 = 25 N. The applied 20 N is less than 25 N, so the block does not move and static friction simply matches the applied force: 20 N. Kinetic friction would act only once the block began sliding.', { difficulty: 'easy' }),
            mkQ('A block of mass 5 kg slides on a horizontal floor with constant velocity under a horizontal pull. If the coefficient of kinetic friction is 0.4, what is the magnitude of the pull? (Take g = 10 m/s²)', ['30 N', '10 N', '20 N', '40 N'], 2, 'At constant velocity the net force is zero, so the pull equals the kinetic friction: F = μk × N = μk × mg = 0.4 × 5 × 10 = 20 N. Any larger pull would accelerate the block.', { difficulty: 'medium' }),
            mkQ('The coefficient of static friction between a block and an inclined plane is 1/√3. What is the angle of repose for this pair of surfaces?', ['15°', '45°', '60°', '30°'], 3, 'At the angle of repose the block is on the verge of sliding, so mg sinθ = μs × mg cosθ, giving tanθ = μs. With μs = 1/√3, θ = tan⁻¹(1/√3) = 30°.', { difficulty: 'medium' }),
            mkQ('A block of mass 2 kg rests on an incline of 30°. The coefficient of static friction is 1/√3. What minimum force parallel to the incline is needed to just start pulling the block up? (Take g = 10 m/s²)', ['10 N', '15 N', '20 N', '30 N'], 2, 'The pull must overcome both the component of gravity down the plane, mg sinθ = 2 × 10 × 0.5 = 10 N, and the maximum static friction, μs × mg cosθ = (1/√3)(20)(√3/2) = 10 N. So F = 10 + 10 = 20 N just starts upward motion.', { difficulty: 'hard' }),
            mkQ('Two blocks of masses 4 kg and 6 kg are in contact on a rough horizontal floor with coefficient of kinetic friction 0.2. A horizontal force of 30 N pushes the 4 kg block. What is the contact force between the blocks? (Take g = 10 m/s²)', ['18 N', '12 N', '15 N', '24 N'], 0, 'Total friction = μ(M1 + M2)g = 0.2 × 10 × 10 = 20 N, so the net force is 30 - 20 = 10 N and a = 10/10 = 1 m/s². For the 6 kg block, F_c - μ × 6 × 10 = 6 × 1, so F_c = 6 + 12 = 18 N.', { difficulty: 'hard' }),
          ],
        },
      ],
    },
    {
      id: 'work-energy-power', name: 'Work, Energy & Power',
      topics: [
        {
          id: 'work-ke-theorem', name: 'Work & Kinetic Energy Theorem', questions: [
            mkQ('A force of 10 N displaces a body by 5 m in the direction of the force. How much work is done?', ['25 J', '50 J', '100 J', '2 J'], 1, 'Work done is W = F × d × cosθ. Here the force and displacement are parallel, so cos 0° = 1 and W = 10 × 5 = 50 J. This energy is transferred to the body, increasing its kinetic energy if it starts from rest.', { difficulty: 'easy' }),
            mkQ('What is the kinetic energy of a body of mass 2 kg moving at 5 m/s?', ['10 J', '20 J', '25 J', '50 J'], 2, 'Kinetic energy is KE = (1/2)mv² = (1/2)(2)(5²) = 25 J. Kinetic energy scales as the square of the speed, so doubling the speed quadruples the KE.', { difficulty: 'easy' }),
            mkQ('A force of 10 N acts at 60° to the direction of displacement, moving the body 4 m. What is the work done by the force?', ['40 J', '10 J', '30 J', '20 J'], 3, 'W = F × d × cosθ = 10 × 4 × cos 60° = 40 × 0.5 = 20 J. Only the component of the force along the displacement, F cosθ = 5 N, contributes to the work.', { difficulty: 'medium' }),
            mkQ('A body of mass 2 kg moving at 10 m/s is brought to rest by a constant retarding force over a distance of 25 m. What is the magnitude of the force?', ['4 N', '2 N', '8 N', '10 N'], 0, 'By the work-energy theorem, the work done equals the change in kinetic energy: 0 - (1/2)mv² = -(1/2)(2)(10²) = -100 J. The magnitude satisfies F × d = 100, so F = 100/25 = 4 N. The negative sign simply marks that the force opposes the motion.', { difficulty: 'medium' }),
            mkQ('A force F = (3i + 4j) N displaces a body by d = (5i + 2j) m. What is the work done?', ['15 J', '8 J', '23 J', '7 J'], 2, 'For constant vectors, W = F·d = (3)(5) + (4)(2) = 15 + 8 = 23 J. The scalar (dot) product adds the products of matching components because the force and displacement are constant in direction.', { difficulty: 'hard' }),
            mkQ('The kinetic energy of a body is increased by 300%. By what percentage does its momentum increase?', ['100%', '300%', '200%', '150%'], 0, 'KE ∝ v² while momentum p ∝ v. A 300% increase means the final KE is 4 times the initial, so the speed doubles (√4 = 2). Doubling the speed doubles the momentum, which is a 100% increase.', { difficulty: 'hard' }),
          ],
        },
        {
          id: 'pe-conservation', name: 'Potential Energy & Conservation of Energy', questions: [
            mkQ('A body of mass 2 kg is at a height of 10 m above the ground. What is its gravitational potential energy relative to the ground? (Take g = 10 m/s²)', ['200 J', '100 J', '20 J', '400 J'], 0, 'Gravitational potential energy is U = mgh = 2 × 10 × 10 = 200 J. It represents the energy the mass would release as kinetic energy if it fell to the ground.', { difficulty: 'easy' }),
            mkQ('A spring of force constant 200 N/m is stretched by 0.1 m. What is the energy stored in the spring?', ['0.5 J', '2 J', '1 J', '10 J'], 2, 'Spring potential energy is U = (1/2)kx² = (1/2)(200)(0.1²) = (1/2)(200)(0.01) = 1 J. Because the energy is quadratic in x, doubling the stretch would quadruple the stored energy.', { difficulty: 'easy' }),
            mkQ('A ball of mass 1 kg is dropped from rest from a height of 20 m. What is its speed just before hitting the ground? (Take g = 10 m/s²)', ['10 m/s', '14 m/s', '40 m/s', '20 m/s'], 3, 'Conservation of mechanical energy gives mgh = (1/2)mv², so v = √(2gh) = √(2 × 10 × 20) = √400 = 20 m/s. The mass cancels out, so the impact speed is the same for any mass dropped from 20 m.', { difficulty: 'medium' }),
            mkQ('A block of mass 0.5 kg is pushed against a spring of force constant 200 N/m, compressing it by 0.2 m, then released on a frictionless surface. What is the block\'s speed as it leaves the spring?', ['2 m/s', '8 m/s', '16 m/s', '4 m/s'], 3, 'The spring\'s stored energy becomes the block\'s kinetic energy: (1/2)kx² = (1/2)mv². Substituting, (1/2)(200)(0.2)² = 4 J and (1/2)(0.5)v² = 0.25v², so 0.25v² = 4, giving v² = 16 and v = 4 m/s.', { difficulty: 'medium' }),
            mkQ('A simple pendulum of length 1 m is released from rest when the string makes 60° with the vertical. What is the speed of the bob at the lowest point? (Take g = 10 m/s²)', ['√5 m/s', '√10 m/s', '√15 m/s', '√20 m/s'], 1, 'The bob drops by h = L(1 - cos 60°) = 1(1 - 0.5) = 0.5 m from its release point to the lowest point. By energy conservation, v = √(2gh) = √(2 × 10 × 0.5) = √10 ≈ 3.16 m/s.', { difficulty: 'hard' }),
            mkQ('A ball of mass 1 kg is dropped from a height of 20 m and rebounds to a height of 5 m. How much mechanical energy is lost in the impact with the ground? (Take g = 10 m/s²)', ['100 J', '250 J', '150 J', '200 J'], 2, 'The energy just before impact is mg × 20 = 200 J and the energy just after rebound is mg × 5 = 50 J. The loss is 200 - 50 = 150 J, dissipated as heat and sound during the inelastic impact.', { difficulty: 'hard' }),
          ],
        },
      ],
    },
  ],
};
