import { describe, expect, it } from 'vitest';
import { checkPlan } from '../../scripts/check-router.mjs';

const qualityPattern = ({ commands }) => {
  const quality = commands.find((args) => args.includes('--project=quality'));
  return new RegExp(quality[quality.indexOf('--grep') + 1]);
};

const title = (route, tag) => `quality pages.spec.js ${route} at 320px rendered check ${tag}`;

describe('focused verification', () => {
  it('builds once and limits design checks to the selected routes and browser journeys', () => {
    const plan = checkPlan('design-check', ['/services', '/services/london/', '/services/']);
    expect(plan.routes).toEqual(['/services/', '/services/london/']);
    expect(plan.commands.filter(([command]) => command === 'build')).toEqual([['build']]);
    expect(plan.commands.some((args) => args.includes('tests/browser/services.spec.js'))).toBe(
      true,
    );
    expect(plan.commands.some((args) => args.includes('tests/browser/service-pages.spec.js'))).toBe(
      true,
    );
    const pattern = qualityPattern(plan);
    expect(pattern.test(title('/services/', '@reflow'))).toBe(true);
    expect(pattern.test(title('/services/london/', '@reflow'))).toBe(true);
    expect(pattern.test(title('/services/uk/', '@reflow'))).toBe(false);
    expect(pattern.test(title('/services/', '@performance'))).toBe(false);
  });

  it('supports the static error page and limits checks to its exact path', () => {
    const plan = checkPlan('design-check', ['/404', '/404.html']);
    expect(plan.routes).toEqual(['/404.html']);
    expect(plan.commands.some((args) => args.includes('tests/browser/not-found.spec.js'))).toBe(
      true,
    );
    const pattern = qualityPattern(plan);
    expect(pattern.test(title('/404.html', '@reflow'))).toBe(true);
    expect(pattern.test(title('/404xhtml', '@reflow'))).toBe(false);
    expect(
      qualityPattern(checkPlan('accessibility-check', ['/404/'])).test(
        title('/404.html', '@keyboard'),
      ),
    ).toBe(true);
  });

  it('selects axe, reflow and keyboard checks and includes home states when selected', () => {
    const pattern = qualityPattern(checkPlan('accessibility-check'));
    expect(pattern.test(title('/', '@reflow'))).toBe(true);
    expect(pattern.test(title('/services/', '@keyboard'))).toBe(true);
    expect(pattern.test('quality hero.spec.js alternate creatives @home-accessibility')).toBe(true);
    expect(pattern.test(title('/services/', '@performance'))).toBe(false);
    expect(pattern.test(title('/services/uk/', '@keyboard'))).toBe(false);
    expect(
      qualityPattern(checkPlan('accessibility-check', ['/services/'])).test('@home-accessibility'),
    ).toBe(false);
  });

  it('runs only the budget tests for selected pages and home interactions', () => {
    const plan = checkPlan('performance-check', ['/']);
    const pattern = qualityPattern(plan);
    expect(pattern.test(title('/', '@performance'))).toBe(true);
    expect(pattern.test('quality pages.spec.js opening mobile navigation @home-performance')).toBe(
      true,
    );
    expect(pattern.test(title('/services/', '@performance'))).toBe(false);
    expect(pattern.test(title('/', '@reflow'))).toBe(false);
    expect(plan.commands.at(-1)).toContain('--workers=1');
  });

  it('validates the production build and search output without a deploy command', () => {
    const plan = checkPlan('deployment-check', [], '');
    expect(plan.env).toEqual({ SITE_URL: 'https://skvisualstudio.com' });
    expect(plan.commands).toEqual([
      ['check'],
      ['test'],
      ['test:integration'],
      ['build'],
      ['exec', 'playwright', 'test', '--project=chromium', 'tests/browser/search.spec.js'],
    ]);
    expect(checkPlan('deployment-check', [], 'https://studio.example').env.SITE_URL).toBe(
      'https://studio.example',
    );
  });

  it('routes the isolated browser fixtures to a local command', () => {
    expect(checkPlan('fixture-check').commands).toEqual([['test:fixtures', '--workers=1']]);
    expect(() => checkPlan('fixture-check', ['/services/'])).toThrow(/takes no routes/);
  });

  it('includes package interactions when the Packages page is selected', () => {
    const design = checkPlan('design-check', ['/packages/']);
    expect(design.commands.some((args) => args.includes('tests/browser/packages.spec.js'))).toBe(
      true,
    );
    expect(
      qualityPattern(checkPlan('accessibility-check', ['/packages/'])).test(
        '@packages-accessibility',
      ),
    ).toBe(true);
    expect(
      qualityPattern(checkPlan('performance-check', ['/packages/'])).test('@packages-performance'),
    ).toBe(true);
    expect(
      qualityPattern(checkPlan('performance-check', ['/services/'])).test('@packages-performance'),
    ).toBe(false);
  });

  it('includes blog checks when a blog route is selected', () => {
    const design = checkPlan('design-check', ['/blog/', '/blog/example/']);
    expect(design.commands.some((args) => args.includes('tests/browser/blog.spec.js'))).toBe(true);
    expect(qualityPattern(design).test(title('/blog/example/', '@reflow'))).toBe(true);
  });

  it('includes Contact form journeys and feedback checks only when selected', () => {
    const design = checkPlan('design-check', ['/contact/']);
    expect(design.commands.some((args) => args.includes('tests/browser/contact.spec.js'))).toBe(
      true,
    );
    expect(
      qualityPattern(checkPlan('accessibility-check', ['/contact/'])).test(
        '@contact-accessibility',
      ),
    ).toBe(true);
    expect(
      qualityPattern(checkPlan('performance-check', ['/contact/'])).test('@contact-performance'),
    ).toBe(true);
    expect(
      qualityPattern(checkPlan('performance-check', ['/services/'])).test('@contact-performance'),
    ).toBe(false);
    expect(
      checkPlan('design-check', ['/']).commands.some((args) =>
        args.includes('tests/browser/contact.spec.js'),
      ),
    ).toBe(true);
  });

  it('rejects unsupported checks and invalid route inputs before building', () => {
    expect(() => checkPlan('invalid')).toThrow(/Unknown check/);
    expect(() => checkPlan('design-check', ['/services/../'])).toThrow(/Invalid route/);
    expect(() => checkPlan('accessibility-check', ['/services/?q=test'])).toThrow(/Invalid route/);
    expect(() => checkPlan('deployment-check', ['/services/'])).toThrow(/whole build/);
  });
});
