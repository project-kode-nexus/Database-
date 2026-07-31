// ==========================================================================
// KODE NEXUS — MATHEMATICS DRAFT (JEE Class 11 + 12)
// Subjects -> Chapters -> Topics -> Questions
// NOTE: ids are intentionally omitted here — they are regenerated at merge.
// ==========================================================================

const mkQ = (q, options, correct, explanation, opts = {}) => ({
  q, options, correct, explanation,
  code: opts.code || null,
  difficulty: opts.difficulty || 'medium',
});

export const MATHS_DRAFT = {
  id: 'maths', name: 'Mathematics', icon: 'chart', accent: 'success',
  tagline: 'Sets · Algebra · Calculus',
  description: 'The exact reasoning JEE Maths rewards — set algebra, quadratic roots, complex numbers, and limits done rigorously.',
  chapters: [
    {
      id: 'sets-relations-functions', name: 'Sets, Relations & Functions',
      topics: [
        {
          id: 'sets-operations', name: 'Sets & Operations', questions: [
            mkQ(
              'If A = {2, 4, 6, 8} and B = {6, 8, 10, 12}, then A ∪ B is:',
              ['{2, 4, 6, 8, 10, 12}', '{6, 8}', '{2, 4, 10, 12}', '{2, 4, 6, 8}'],
              0,
              'The union A ∪ B collects every element that belongs to A or B (or both). Listing A first gives {2, 4, 6, 8}, then add the new elements of B — 10 and 12 — while the common elements 6 and 8 are written only once. Hence A ∪ B = {2, 4, 6, 8, 10, 12}. Elements common to both sets are never duplicated in a set.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'If A = {2, 4, 6, 8} and B = {6, 8, 10, 12}, then A ∩ B is:',
              ['{2, 4, 10, 12}', '{6, 8}', '{2, 4, 6, 8}', '{10, 12}'],
              1,
              'The intersection A ∩ B keeps exactly the elements common to both sets. Comparing A = {2, 4, 6, 8} with B = {6, 8, 10, 12}, the shared elements are 6 and 8, so A ∩ B = {6, 8}. The numbers 2 and 4 belong only to A, while 10 and 12 belong only to B.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'For finite sets A and B, if |A| = 12, |B| = 14 and |A ∪ B| = 21, then |A ∩ B| is:',
              ['3', '7', '5', '4'],
              2,
              'Apply the inclusion–exclusion principle: |A ∪ B| = |A| + |B| − |A ∩ B|. Substituting the given values gives 21 = 12 + 14 − |A ∩ B|, so |A ∩ B| = 26 − 21 = 5. The rule works because adding |A| and |B| counts the elements of A ∩ B twice; subtracting |A ∩ B| once corrects that double count.',
              { difficulty: 'medium' }
            ),
            mkQ(
              "By De Morgan's law, (A ∪ B)^c equals:",
              ['A^c ∪ B^c', 'A^c ∩ B^c', 'A ∩ B', 'A ∪ B'],
              1,
              "De Morgan's laws state that the complement of a union is the intersection of the complements: (A ∪ B)^c = A^c ∩ B^c, while the complement of an intersection is the union of the complements: (A ∩ B)^c = A^c ∪ B^c. An element lies outside A ∪ B exactly when it is outside A and outside B, which is the defining property of A^c ∩ B^c. The option A^c ∪ B^c would instead equal (A ∩ B)^c.",
              { difficulty: 'medium' }
            ),
            mkQ(
              'Let A = {x ∈ ℤ : x^2 < 10}. The number of elements in the power set P(A) is:',
              ['64', '256', '32', '128'],
              3,
              'The integers whose square is less than 10 are −3, −2, −1, 0, 1, 2, 3 — seven integers, because (±3)^2 = 9 < 10 but (±4)^2 = 16 ≥ 10. A power set of a set with n elements has 2^n subsets, so n(P(A)) = 2^7 = 128. A common trap is counting only the non-negative integers and writing 2^4.',
              { difficulty: 'hard' }
            ),
            mkQ(
              'The number of relations from A = {1, 2, 3} to B = {a, b, c, d} is:',
              ['2^7', '144', '2^12', '12'],
              2,
              'A relation from A to B is any subset of the Cartesian product A × B. Since |A| = 3 and |B| = 4, the product has 3 × 4 = 12 ordered pairs. Every subset of a 12-element set gives one relation, so the count is 2^12 = 4096. The value 2^7 would apply to a 7-element product, and 12 is only the number of ordered pairs, not the number of relations.',
              { difficulty: 'hard' }
            ),
          ],
        },
        {
          id: 'functions', name: 'Functions', questions: [
            mkQ(
              'The natural domain of f(x) = sqrt(x − 3) is:',
              ['[3, ∞)', '(3, ∞)', '(−∞, 3]', 'ℝ − {3}'],
              0,
              'A real square root is defined only when the radicand is non-negative, so we need x − 3 ≥ 0, i.e. x ≥ 3. Because x = 3 itself is allowed (sqrt(0) = 0), the left endpoint is included and the domain is the closed interval [3, ∞). The option (3, ∞) wrongly excludes x = 3.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'If f(x) = x^2 + 1 and g(x) = 2x, then f(g(1)) equals:',
              ['3', '9', '4', '5'],
              3,
              'Composition is evaluated inside-out. First g(1) = 2(1) = 2, then f(g(1)) = f(2) = 2^2 + 1 = 5. A common mistake is to compute f(1) = 2 first and then combine the wrong way. Working step by step keeps the substitution order clear.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'Which of the following functions is one-to-one (injective) on ℝ?',
              ['f(x) = x^2', 'f(x) = |x|', 'f(x) = x^3', 'f(x) = sin x'],
              2,
              'A function is injective when distinct inputs always give distinct outputs. The function x^3 is strictly increasing on ℝ, hence injective. By contrast x^2 and |x| are even: f(−a) = f(a) for every a ≠ 0, and sin x is not injective since, for example, sin(0) = sin(π) = 0.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'The function f : ℝ → ℝ given by f(x) = 3x + 2 is bijective. The value of f^(-1)(5) is:',
              ['1', '3', '17', '13'],
              0,
              'To invert f, solve y = 3x + 2 for x: 3x = y − 2, so f^(-1)(y) = (y − 2)/3. Therefore f^(-1)(5) = (5 − 2)/3 = 1. Equivalently, f^(-1)(5) is the input that maps to 5: 3x + 2 = 5 gives x = 1. The value 17 is f(5), not f^(-1)(5).',
              { difficulty: 'medium' }
            ),
            mkQ(
              'The range of f(x) = 1/(x^2 + 1) is:',
              ['[0, 1]', '(0, 1)', '[1, ∞)', '(0, 1]'],
              3,
              'Since x^2 ≥ 0 for all real x, the denominator satisfies x^2 + 1 ≥ 1, so 0 < 1/(x^2 + 1) ≤ 1. The maximum value 1 is attained at x = 0, and as |x| grows the value shrinks toward 0 without ever reaching it. Hence the range is the half-open interval (0, 1].',
              { difficulty: 'hard' }
            ),
            mkQ(
              'If f(x) = x/(x + 1) and g(x) = 2x, then (f ∘ g)(x) equals:',
              ['2x/(x + 1)', '2x/(2x + 1)', 'x/(2x + 1)', '4x/(2x + 1)'],
              1,
              'The composition (f ∘ g)(x) means apply g first, then f: (f ∘ g)(x) = f(g(x)) = f(2x). Substituting t = 2x into f(t) = t/(t + 1) gives (2x)/(2x + 1). The distractor 2x/(x + 1) is actually (g ∘ f)(x) = 2·x/(x + 1), which shows that composition order matters.',
              { difficulty: 'hard' }
            ),
          ],
        },
      ],
    },
    {
      id: 'algebra-quadratics-complex', name: 'Algebra: Quadratics & Complex Numbers',
      topics: [
        {
          id: 'quadratic-equations', name: 'Quadratic Equations', questions: [
            mkQ(
              'The roots of the equation x^2 − 5x + 6 = 0 are:',
              ['2 and 3', '−2 and −3', '1 and 6', '−1 and 6'],
              0,
              "Factor the quadratic: x^2 − 5x + 6 = (x − 2)(x − 3). Setting each factor to zero gives x = 2 and x = 3. As a check, the sum of the roots is 2 + 3 = 5 = −b/a and the product is 2 × 3 = 6 = c/a, which agrees with Vieta's relations.",
              { difficulty: 'easy' }
            ),
            mkQ(
              'The discriminant of the equation x^2 − 4x + 3 = 0 is:',
              ['0', '16', '4', '8'],
              2,
              'For ax^2 + bx + c = 0, the discriminant is D = b^2 − 4ac. Here a = 1, b = −4 and c = 3, so D = (−4)^2 − 4(1)(3) = 16 − 12 = 4. Because D is a positive perfect square, the equation has two real, rational, distinct roots.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'For which value(s) of k does the equation x^2 + kx + 4 = 0 have equal roots?',
              ['±2', '±4', '4', '−4'],
              1,
              'Equal (repeated) roots occur exactly when the discriminant is zero. Here D = b^2 − 4ac = k^2 − 4(1)(4) = k^2 − 16, so we need k^2 − 16 = 0, giving k = ±4. With k = 4 the equation becomes (x + 2)^2 = 0 and with k = −4 it becomes (x − 2)^2 = 0, both having a double root.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'The sum and product of the roots of 2x^2 − 6x + 5 = 0 are respectively:',
              ['−3 and 5/2', '3 and −5/2', '6 and 5', '3 and 5/2'],
              3,
              "By Vieta's relations, for ax^2 + bx + c = 0 the sum of the roots is −b/a and the product is c/a. With a = 2, b = −6 and c = 5, the sum is 6/2 = 3 and the product is 5/2. Note that the discriminant is D = 36 − 40 = −4 < 0, so the roots are complex, but Vieta's relations hold for complex roots too.",
              { difficulty: 'medium' }
            ),
            mkQ(
              'If α and β are the roots of x^2 − 5x + 3 = 0, then α^2 + β^2 equals:',
              ['25', '31', '19', '15'],
              2,
              "Vieta's relations give α + β = 5 and αβ = 3. Use the identity α^2 + β^2 = (α + β)^2 − 2αβ = 5^2 − 2(3) = 25 − 6 = 19. The option 25 is the trap of stopping at (α + β)^2, while 31 would come from adding 2αβ instead of subtracting it.",
              { difficulty: 'hard' }
            ),
            mkQ(
              'If the roots of x^2 − 6x + k = 0 are in the ratio 1 : 2, then k equals:',
              ['8', '4', '12', '16'],
              0,
              'Let the roots be α and 2α. Their sum is α + 2α = 3α, and by Vieta this equals −b/a = 6, so α = 2 and the roots are 2 and 4. Their product is 2 × 4 = 8, and by Vieta the product equals c/a = k, so k = 8. As a check, x^2 − 6x + 8 = (x − 2)(x − 4).',
              { difficulty: 'hard' }
            ),
          ],
        },
        {
          id: 'complex-numbers', name: 'Complex Numbers', questions: [
            mkQ(
              'The modulus of z = 3 + 4i is:',
              ['7', '25', '5', '1'],
              2,
              'For z = a + bi, the modulus is |z| = sqrt(a^2 + b^2). Substituting a = 3 and b = 4 gives |3 + 4i| = sqrt(9 + 16) = sqrt(25) = 5. Geometrically this is the distance of the point (3, 4) from the origin in the Argand plane — the hypotenuse of a 3-4-5 right triangle.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'The conjugate of 3 − 2i is:',
              ['3 + 2i', '−3 + 2i', '−3 − 2i', '2 − 3i'],
              0,
              'The conjugate of a + bi is a − bi: keep the real part unchanged and reverse the sign of the imaginary part. Therefore the conjugate of 3 − 2i is 3 + 2i. Conjugation is what makes |z|^2 = z·z̄, since (3 − 2i)(3 + 2i) = 9 + 4 = 13.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'The product (2 + 3i)(4 − i) equals:',
              ['11 − 10i', '11 + 10i', '8 + 10i', '5 + 10i'],
              1,
              'Expand term by term and use i^2 = −1: (2 + 3i)(4 − i) = 8 − 2i + 12i − 3i^2 = 8 + 10i + 3 = 11 + 10i. The real parts 8 and 3 combine to 11 and the imaginary parts −2i and 12i combine to 10i. Treating −3i^2 as −3i (forgetting i^2 = −1) produces the distractor 11 − 10i.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'The principal argument of z = −1 + i is:',
              ['π/4', '−π/4', '5π/4', '3π/4'],
              3,
              'The point (−1, 1) lies in the second quadrant, where the real part is negative and the imaginary part is positive. The reference angle satisfies tan θ = 1, i.e. π/4, so the angle measured from the positive real axis is π − π/4 = 3π/4. The principal argument is chosen in (−π, π], which excludes 5π/4.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'By De Moivre\'s theorem, (cos 30° + i sin 30°)^12 equals:',
              ['−1', '1', 'i', '−i'],
              1,
              "De Moivre's theorem states (cos θ + i sin θ)^n = cos(nθ) + i sin(nθ). With θ = 30° and n = 12, the expression becomes cos(360°) + i sin(360°) = 1 + 0i = 1. Since 12 × 30° = 360° is a full rotation, the point on the unit circle returns to (1, 0).",
              { difficulty: 'hard' }
            ),
            mkQ(
              'If z = 1 + i, then z^4 equals:',
              ['4', '4i', '−4', '−4i'],
              2,
              'Compute in two steps: z^2 = (1 + i)^2 = 1 + 2i + i^2 = 2i, since i^2 = −1, and then z^4 = (z^2)^2 = (2i)^2 = 4i^2 = −4. Alternatively, write 1 + i = sqrt(2)(cos(π/4) + i sin(π/4)) and use De Moivre: (sqrt(2))^4(cos π + i sin π) = 4(−1) = −4. Both routes agree.',
              { difficulty: 'hard' }
            ),
          ],
        },
      ],
    },
    {
      id: 'limits-differentiation', name: 'Limits, Continuity & Differentiation',
      topics: [
        {
          id: 'limits-continuity', name: 'Limits & Continuity', questions: [
            mkQ(
              'lim(x->0) (sin x)/x equals:',
              ['1', '0', '∞', '−1'],
              0,
              'This is the fundamental standard limit: as x -> 0 (angles in radians), sin x behaves like x, so sin x / x -> 1. It is the cornerstone for evaluating other trigonometric limits and equals the derivative of sin x at x = 0. Do not confuse it with lim(x->∞) (sin x)/x = 0.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'lim(x->3) (x^2 − 9)/(x − 3) equals:',
              ['0', '6', '3', '9'],
              1,
              'Direct substitution gives the indeterminate form 0/0, so factor first: x^2 − 9 = (x − 3)(x + 3). For x ≠ 3 the quotient simplifies to x + 3, whose limit as x -> 3 is 3 + 3 = 6. The original function has a removable discontinuity, a hole, at x = 3.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'lim(x->0) (1 − cos x)/x^2 equals:',
              ['1', '0', '1/2', '1/4'],
              2,
              'Use the half-angle identity 1 − cos x = 2 sin^2(x/2). Then (1 − cos x)/x^2 = 2 sin^2(x/2)/x^2 = (1/2)·[sin(x/2)/(x/2)]^2. Since sin(x/2)/(x/2) -> 1, the limit is (1/2)·1^2 = 1/2. This limit underlies the small-angle approximation and the derivative of cos x.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'lim(x->0) (sin 3x)/x equals:',
              ['1', '0', '1/3', '3'],
              3,
              'Rewrite (sin 3x)/x = 3·(sin 3x)/(3x). As x -> 0 the argument 3x also tends to 0, and sin(3x)/(3x) -> 1 by the standard limit, so the whole expression tends to 3·1 = 3. In general lim(x->0) (sin kx)/x = k.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'Let f(x) = (sin kx)/x for x ≠ 0 and f(0) = 6. If f is continuous at x = 0, then k equals:',
              ['6', '3', '1', '2'],
              0,
              'Continuity at x = 0 requires lim(x->0) f(x) = f(0) = 6. Using the standard limit, lim(x->0) (sin kx)/x = k·lim(x->0) (sin kx)/(kx) = k. Setting k = 6 makes the limit equal to the assigned value f(0) = 6, so the function is continuous at x = 0.',
              { difficulty: 'hard' }
            ),
            mkQ(
              'lim(x->∞) (3x^2 + 2x + 1)/(2x^2 − x + 5) equals:',
              ['3/5', '∞', '3/2', '0'],
              2,
              'Divide the numerator and denominator by the highest power of x, which is x^2: (3 + 2/x + 1/x^2)/(2 − 1/x + 5/x^2). As x -> ∞ every term with a power of x in the denominator tends to 0, leaving 3/2. In general, when numerator and denominator have equal degree, the limit is the ratio of the leading coefficients.',
              { difficulty: 'hard' }
            ),
          ],
        },
        {
          id: 'differentiation', name: 'Differentiation', questions: [
            mkQ(
              'd/dx (x^5) equals:',
              ['5x^4', 'x^4', '5x^5', '5x^6'],
              0,
              'Apply the power rule d/dx (x^n) = n·x^(n−1) with n = 5. The exponent drops by one to 4 and the old exponent becomes the coefficient, giving 5x^4. This is the most basic differentiation rule in calculus.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'd/dx (cos x) equals:',
              ['sin x', '−cos x', 'cos x', '−sin x'],
              3,
              'The derivative of cos x is −sin x. One way to see it is cos x = sin(π/2 − x), and the chain rule gives −cos(π/2 − x) = −sin x. The negative sign is the detail that distinguishes this from d/dx (sin x) = cos x.',
              { difficulty: 'easy' }
            ),
            mkQ(
              'd/dx (e^(2x)) equals:',
              ['2e^(2x)', 'e^(2x)', '2e^x', 'e^2'],
              0,
              'Use the chain rule: d/dx (e^u) = e^u · du/dx. With u = 2x and du/dx = 2, we get e^(2x) · 2 = 2e^(2x). The factor 2 coming from the inner derivative is the part students most often forget.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'd/dx (ln(x^2 + 1)) equals:',
              ['1/(x^2 + 1)', '2/(x^2 + 1)', '2x/(x^2 + 1)', '2x · ln(x^2 + 1)'],
              2,
              'By the chain rule, d/dx (ln u) = (1/u)·du/dx. Here u = x^2 + 1 and du/dx = 2x, so the derivative is 2x/(x^2 + 1). Writing just 1/(x^2 + 1) ignores the inner derivative 2x — the classic chain-rule error.',
              { difficulty: 'medium' }
            ),
            mkQ(
              'd/dx (x^2 e^x) equals:',
              ['2x e^x', 'e^x(x^2 + 2x)', 'x^2 e^x', 'e^x(x^2 − 2x)'],
              1,
              'Apply the product rule with u = x^2 and v = e^x; their derivatives are 2x and e^x respectively, so the derivative is (2x)e^x + x^2 e^x = e^x(x^2 + 2x). Both terms share the factor e^x, giving the factored form e^x(x^2 + 2x) = x·e^x(x + 2).',
              { difficulty: 'hard' }
            ),
            mkQ(
              'The equation of the tangent to the curve y = x^2 at the point (1, 1) is:',
              ['y = 2x + 1', 'y = x + 1', 'y = 2x − 1', 'y = 2x'],
              2,
              'The slope of the tangent equals the derivative at the point of contact. The derivative of x^2 is 2x, so at x = 1 the slope is 2. Using the point-slope form through (1, 1): y − 1 = 2(x − 1), which simplifies to y = 2x − 1. As a check, this line passes through (1, 1) and has slope 2.',
              { difficulty: 'hard' }
            ),
          ],
        },
      ],
    },
  ],
};
