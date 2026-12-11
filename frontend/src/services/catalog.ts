export const categories = ['Mercearia', 'Frescos', 'Ovos e laticínios'] as const;
type Category = typeof categories[number];

const details: Record<string, { photo: string; category: Category; position?: string }> = {
  'Arroz agulhinha': { photo: 'arroz', category: 'Mercearia' },
  'Aveia em flocos': { photo: 'aveia', category: 'Mercearia' },
  'Azeite de oliva': { photo: 'azeite', category: 'Mercearia', position: 'center 55%' },
  'Banana prata': { photo: 'banana', category: 'Frescos' },
  'Café torrado': { photo: 'cafe', category: 'Mercearia' },
  'Farinha de trigo': { photo: 'farinha', category: 'Mercearia' },
  'Feijão carioca': { photo: 'feijao', category: 'Mercearia' },
  'Leite integral': { photo: 'leite', category: 'Ovos e laticínios', position: 'center 47%' },
  'Macarrão penne': { photo: 'penne', category: 'Mercearia' },
  'Manteiga': { photo: 'manteiga', category: 'Ovos e laticínios' },
  'Molho de tomate': { photo: 'molho', category: 'Mercearia' },
  'Ovos caipiras': { photo: 'ovos', category: 'Ovos e laticínios' },
};

export function describeProduct(label: string) {
  const [name, unit] = label.split(' · ');
  const entry = details[name];
  return { name, unit, category: entry?.category ?? 'Mercearia',
    image: entry ? '/img/' + entry.photo + '.jpg' : undefined, position: entry?.position };
}
