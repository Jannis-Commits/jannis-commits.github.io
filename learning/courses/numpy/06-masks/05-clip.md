---
title: Clipping Values
type: code
runtime: any
check: tests
xp: 15
---
Sometimes values must stay inside a safe range: a volume knob goes from 0 to 100, a health bar can't be negative. **Clipping** squeezes everything into `[low, high]`: values below `low` become `low`, values above `high` become `high`, and the rest stay as they are.

```python
import numpy as np

volume = np.array([-20, 35, 80, 140, 100])

np.clip(volume, 0, 100)     # [  0  35  80 100 100]
```

`np.clip(arr, low, high)` returns a **new** array and leaves the original alone. You can clip against only one side by passing `None` for the other bound: `np.clip(arr, 0, None)` only stops values from going negative.

It does the same job as chaining `np.minimum` and `np.maximum`, or as two masked assignments, but in one clear step.

```python
np.clip(arr, 0, None)       # no negatives
np.clip(arr, None, 10)      # nothing above 10
```

## Task

The tavern's thermometer is jittery. Using `readings`:

- `safe`: the readings clipped into the range **0 to 40**.
- `no_negative`: the readings with negatives raised to 0, and no upper limit.
- `unit`: the array `ratios` clipped to the range **0 to 1**.

```python starter
import numpy as np

readings = np.array([-5, 12, 38, 55, 40, -1, 20])
ratios = np.array([-0.2, 0.3, 0.9, 1.4])

safe = None
no_negative = None
unit = None
```

```python solution
import numpy as np

readings = np.array([-5, 12, 38, 55, 40, -1, 20])
ratios = np.array([-0.2, 0.3, 0.9, 1.4])

safe = np.clip(readings, 0, 40)
no_negative = np.clip(readings, 0, None)
unit = np.clip(ratios, 0, 1)
```

```python tests
import numpy as np


def test_safe():
    assert safe is not None and np.asarray(safe).tolist() == [0, 12, 38, 40, 40, 0, 20], "safe should be readings clipped to 0..40: [0, 12, 38, 40, 40, 0, 20]"


def test_no_negative():
    assert no_negative is not None and np.asarray(no_negative).tolist() == [0, 12, 38, 55, 40, 0, 20], "no_negative should only fix the negatives, 55 stays 55"


def test_unit():
    assert unit is not None and np.allclose(unit, [0, 0.3, 0.9, 1.0]), "unit should be ratios clipped to 0..1: [0, 0.3, 0.9, 1.0]"


def test_inputs_unchanged():
    assert readings.tolist() == [-5, 12, 38, 55, 40, -1, 20], "readings must stay unchanged (np.clip returns a new array)"
```

## Hints
- `np.clip(readings, 0, 40)` takes the array, the low bound and the high bound.
- For one-sided clipping use `None` for the side you don't want to limit: `np.clip(readings, 0, None)`.
- Floats work the same way: `np.clip(ratios, 0, 1)`.
