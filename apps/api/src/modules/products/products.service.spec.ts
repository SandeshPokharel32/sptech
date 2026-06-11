import { parseSpecParam } from './products.service';

describe('parseSpecParam', () => {
  it('groups values by key (OR within key, AND across keys)', () => {
    const map = parseSpecParam('RAM:16GB,RAM:32GB,Type:Gaming');
    expect(map.get('RAM')).toEqual(['16GB', '32GB']);
    expect(map.get('Type')).toEqual(['Gaming']);
  });

  it('keeps colons inside values and skips malformed pairs', () => {
    const map = parseSpecParam('Display:15.6" FHD:120Hz,:bad,noseparator,Storage:1TB');
    expect(map.get('Display')).toEqual(['15.6" FHD:120Hz']);
    expect(map.get('Storage')).toEqual(['1TB']);
    expect(map.size).toBe(2);
  });

  it('returns an empty map for undefined', () => {
    expect(parseSpecParam(undefined).size).toBe(0);
  });
});
