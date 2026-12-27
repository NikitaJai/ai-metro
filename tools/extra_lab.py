#!/usr/bin/env python3
"""The exercises of the code lab. Writes lessons/extra/lab.json (tools/build.py copies it into the site).

  python3 tools/extra_lab.py          write the file
  python3 tools/extra_lab.py --test   also run every solution against its own checks (needs NumPy for some groups)
"""
import json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
G = []


def group(gid, title, sub, **kw): G.append({"id": gid, "t": title, "s": sub, **kw, "x": []})


def ex(xid, title, q, code, tests, hint, sol, after=None, **kw):
    x = {"id": xid, "t": title, "q": q.strip(), "code": code.strip("\n") + "\n", "tests": tests, "hint": hint, "sol": sol.strip("\n"), **kw}
    if after: x["after"] = after
    G[-1]["x"].append(x)


# ------------------------------------------------------------------ Python basics
group("py1", "First steps", "Python, 8 short exercises")
ex("tip", "Split the bill", """
Four friends pay a bill of 1,260 rupees and add a 10% tip. How much does each one pay?
Store the result in `each`.
""", """
bill = 1260
friends = 4
# your code:
each = 0
print(each)
""", [["`each` is right", "abs(each - 346.5) < 0.01"]], "First add the tip: `bill * 1.10`. Then divide by the friends.", """
bill = 1260
friends = 4
each = bill * 1.10 / friends
print(each)
""")
ex("evens", "Only the even ones", """
Write a function `evens(numbers)` that returns a new list with only the even numbers.
Example: `evens([1, 2, 3, 4])` gives `[2, 4]`.
""", """
def evens(numbers):
    # your code
    return []

print(evens([1, 2, 3, 4]))
""", [["[1, 2, 3, 4] gives [2, 4]", "evens([1, 2, 3, 4]) == [2, 4]"], ["Works with an empty list", "evens([]) == []"], ["0 and negative numbers too", "evens([0, -2, -3]) == [0, -2]"]],
   "`n % 2 == 0` is true for even numbers. A list comprehension does it in one line.", """
def evens(numbers):
    return [n for n in numbers if n % 2 == 0]

print(evens([1, 2, 3, 4]))
""")
ex("average", "Average, but safe", """
Write `average(numbers)`. It returns the average of a list.
If the list is empty, return `None` instead of crashing.
""", """
def average(numbers):
    # your code
    return 0

print(average([4, 8]))
""", [["[4, 8] gives 6", "average([4, 8]) == 6"], ["An empty list gives None", "average([]) is None"], ["Works with decimals", "abs(average([0.5, 1.0, 1.5]) - 1.0) < 1e-9"]],
   "`if not numbers:` is true for an empty list.", """
def average(numbers):
    if not numbers:
        return None
    return sum(numbers) / len(numbers)

print(average([4, 8]))
""", "Empty lists are a common reason why programs crash.")
ex("count-words", "Count the words", """
Write `count_words(text)`. It returns a dictionary: each word in small letters and how often it appears.
Example: `count_words("Chai chai coffee")` gives `{"chai": 2, "coffee": 1}`.
""", """
def count_words(text):
    counts = {}
    # your code
    return counts

print(count_words("Chai chai coffee"))
""", [["Chai chai coffee", "count_words('Chai chai coffee') == {'chai': 2, 'coffee': 1}"], ["Empty text gives an empty dictionary", "count_words('') == {}"], ["Several spaces do no harm", "count_words('a  b a') == {'a': 2, 'b': 1}"]],
   "`text.lower().split()` gives the words. `counts.get(w, 0) + 1` counts up, even for a new word.", """
def count_words(text):
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts

print(count_words("Chai chai coffee"))
""", "You have just built the heart of a bag-of-words model.")
ex("fizz", "Metro announcements", """
Return a list for the stations 1 to `n`: normally the number, but `"tea"` if it can be divided by 3, `"lift"` if it can be divided by 5, and `"tea and lift"` if both.
This famous task is called FizzBuzz. It is still asked.
""", """
def announce(n):
    # your code
    return []

print(announce(15))
""", [["The first five", "announce(5) == [1, 2, 'tea', 4, 'lift']"], ["15 has both", "announce(15)[14] == 'tea and lift'"], ["Right length", "len(announce(30)) == 30"]],
   "Check the case with **both** first. Otherwise it is caught by the first `if`.", """
def announce(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("tea and lift")
        elif i % 3 == 0:
            out.append("tea")
        elif i % 5 == 0:
            out.append("lift")
        else:
            out.append(i)
    return out

print(announce(15))
""")
ex("clean-names", "Tidy up names", """
Names come in like this: `"  asha SHARMA "`. Write `tidy(name)` that returns `"Asha Sharma"`: no spaces at the ends, only one space in between, first letters large.
""", """
def tidy(name):
    # your code
    return name

print(tidy("  asha   SHARMA "))
""", [["Spaces at the ends and in between", "tidy('  asha   SHARMA ') == 'Asha Sharma'"], ["One word", "tidy('ravi') == 'Ravi'"], ["Empty stays empty", "tidy('   ') == ''"]],
   "`name.split()` throws all spaces away. `' '.join(…)` puts one back. `.title()` makes the letters right.", """
def tidy(name):
    return " ".join(name.split()).title()

print(tidy("  asha   SHARMA "))
""")
ex("safe-number", "Numbers from people", """
People type prices as `"1,200"`, `"₹450"` or `"free"`. Write `to_number(text)`: it returns the number, or `None` if there is none.
""", """
def to_number(text):
    # your code
    return None

print(to_number("1,200"), to_number("₹450"), to_number("free"))
""", [["1,200 becomes 1200", "to_number('1,200') == 1200"], ["₹450 becomes 450", "to_number('₹450') == 450"], ["free becomes None", "to_number('free') is None"], ["Decimals work", "to_number('99.50') == 99.5"]],
   "Remove the signs with `.replace(',', '')` and `.replace('₹', '')`. Then try `float(…)` inside `try`, and catch `ValueError`.", """
def to_number(text):
    clean = text.replace(",", "").replace("₹", "").strip()
    try:
        return float(clean)
    except ValueError:
        return None

print(to_number("1,200"), to_number("₹450"), to_number("free"))
""", "This little function appears in nearly every data project.")
ex("wallet", "A class for a wallet", """
Write a class `Wallet` with `add(amount)`, `pay(amount)` and the attribute `money`. It starts with 0.
`pay` returns `True` if there was enough money, otherwise `False`, and then nothing changes.
""", """
class Wallet:
    def __init__(self):
        self.money = 0
    # your code

w = Wallet()
""", [["Starts with 0", "Wallet().money == 0"], ["Add and pay", "(lambda w: (w.add(100), w.pay(30), w.money)[2])(Wallet()) == 70"], ["Too expensive: False, nothing changes", "(lambda w: (w.add(10), w.pay(30), w.money)[1:])(Wallet()) == (False, 10)"], ["Enough money: True", "(lambda w: (w.add(10), w.pay(10))[1])(Wallet()) is True"]],
   "Inside a method, you reach the money with `self.money`. In `pay`, first check, then subtract.", """
class Wallet:
    def __init__(self):
        self.money = 0

    def add(self, amount):
        self.money += amount

    def pay(self, amount):
        if amount > self.money:
            return False
        self.money -= amount
        return True

w = Wallet()
""")

# ------------------------------------------------------------------ interview Python
group("py2", "Interview Python", "The patterns that come up again and again")
ex("two-sum", "Two sum", """
Find two different places in the list whose numbers add up to `target`. Return them as `(i, j)` with `i < j`, or `None`.
Go through the list **only once**.
""", """
def two_sum(numbers, target):
    # your code
    return None

print(two_sum([8, 3, 11, 7], 10))
""", [["[8, 3, 11, 7] and 10", "two_sum([8, 3, 11, 7], 10) == (1, 3)"], ["Two equal numbers", "two_sum([5, 5], 10) == (0, 1)"], ["No pair gives None", "two_sum([1, 2], 10) is None"], ["Fast enough for 200,000 numbers", "two_sum(list(range(200000)), 399997) == (199998, 199999)"]],
   "Remember each number with its place in a dictionary. For each new number ask: have I seen `target - x`?", """
def two_sum(numbers, target):
    seen = {}
    for i, x in enumerate(numbers):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
    return None

print(two_sum([8, 3, 11, 7], 10))
""", "From n² to n with one dictionary. This idea helps in many interview tasks.")
ex("brackets", "Are the brackets right?", """
`"([])"` is fine, `"([)]"` is not. Write `balanced(text)` that returns `True` or `False`. Ignore all other characters.
""", """
def balanced(text):
    # your code
    return True

print(balanced("([])"), balanced("([)]"))
""", [["([]) is fine", "balanced('([])') is True"], ["([)] is not", "balanced('([)]') is False"], ["One is missing", "balanced('((') is False"], ["Starts with a closing one", "balanced(')(') is False"], ["Other characters", "balanced('f(x)[1]{a}') is True"]],
   "Use a list as a stack. Opening: `append`. Closing: the last one must fit, `pop` it. At the end, the stack must be empty.", """
def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in text:
        if c in "([{":
            stack.append(c)
        elif c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
    return not stack

print(balanced("([])"), balanced("([)]"))
""")
ex("window", "Longest word without repeats", """
Return the length of the longest piece of `s` in which no letter appears twice.
Example: `"abcabcbb"` gives 3, because of `"abc"`.
""", """
def longest(s):
    # your code
    return 0

print(longest("abcabcbb"))
""", [["abcabcbb gives 3", "longest('abcabcbb') == 3"], ["bbbb gives 1", "longest('bbbb') == 1"], ["Empty gives 0", "longest('') == 0"], ["pwwkew gives 3", "longest('pwwkew') == 3"], ["abba gives 2", "longest('abba') == 2"]],
   "Slide a window: remember where you last saw each letter. If it is inside the window, move the start behind it.", """
def longest(s):
    last, start, best = {}, 0, 0
    for i, c in enumerate(s):
        if c in last and last[c] >= start:
            start = last[c] + 1
        last[c] = i
        best = max(best, i - start + 1)
    return best

print(longest("abcabcbb"))
""", "This pattern is called sliding window.")
ex("merge", "Merge meetings", """
Meetings are pairs of start and end. Merge those that overlap or touch.
Example: `[(9, 10), (13, 15), (10, 12)]` gives `[(9, 12), (13, 15)]`.
""", """
def merge(meetings):
    # your code
    return meetings

print(merge([(9, 10), (13, 15), (10, 12)]))
""", [["The example", "[tuple(m) for m in merge([(9, 10), (13, 15), (10, 12)])] == [(9, 12), (13, 15)]"], ["One inside the other", "[tuple(m) for m in merge([(1, 10), (2, 3)])] == [(1, 10)]"], ["Empty list", "merge([]) == []"]],
   "First sort by the start. Then compare each meeting with the last one in the result.", """
def merge(meetings):
    out = []
    for s, e in sorted(meetings):
        if out and s <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], e))
        else:
            out.append((s, e))
    return out

print(merge([(9, 10), (13, 15), (10, 12)]))
""")
ex("binary", "Binary search", """
The list is sorted. Return the place of `x`, or `-1`. Halve the area again and again, do not go through it one by one.
""", """
def find(a, x):
    # your code
    return -1

print(find([2, 5, 8, 12, 19], 12))
""", [["Finds 12", "find([2, 5, 8, 12, 19], 12) == 3"], ["First and last", "find([2, 5, 8], 2) == 0 and find([2, 5, 8], 8) == 2"], ["Not there", "find([2, 5, 8], 6) == -1"], ["Empty list", "find([], 1) == -1"]],
   "Keep `lo` and `hi`. Look in the middle. Too small? `lo = mid + 1`. Too large? `hi = mid - 1`.", """
def find(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(find([2, 5, 8, 12, 19], 12))
""", "A million entries, 20 steps. That is what a database index does.")
ex("top-k", "The k most common", """
Return the `k` most common words of a list, the most common first. If two are equally common, take them in alphabetical order.
""", """
def top_k(words, k):
    # your code
    return []

print(top_k(["tea", "bus", "tea", "auto", "bus", "tea"], 2))
""", [["tea, then bus", "top_k(['tea', 'bus', 'tea', 'auto', 'bus', 'tea'], 2) == ['tea', 'bus']"], ["Alphabet if equal", "top_k(['b', 'a'], 2) == ['a', 'b']"], ["k larger than the list", "top_k(['a'], 5) == ['a']"]],
   "Count with `collections.Counter`. Then sort with `key=lambda w: (-count[w], w)`.", """
from collections import Counter

def top_k(words, k):
    count = Counter(words)
    return sorted(count, key=lambda w: (-count[w], w))[:k]

print(top_k(["tea", "bus", "tea", "auto", "bus", "tea"], 2))
""")
ex("islands", "Count the islands", """
A map of `1` (land) and `0` (water). Fields that touch at a side belong together. How many islands are there?
""", """
def islands(grid):
    # your code
    return 0

print(islands([[1, 1, 0], [0, 0, 0], [0, 1, 1]]))
""", [["Two islands", "islands([[1, 1, 0], [0, 0, 0], [0, 1, 1]]) == 2"], ["Diagonal does not count", "islands([[1, 0], [0, 1]]) == 2"], ["Only water", "islands([[0, 0]]) == 0"], ["One large one", "islands([[1, 1], [1, 1]]) == 1"]],
   "When you find land, count one island and walk over all connected land with a stack. Mark what you have visited.", """
def islands(grid):
    seen, n = set(), 0
    H, W = len(grid), len(grid[0])
    for y in range(H):
        for x in range(W):
            if grid[y][x] != 1 or (y, x) in seen:
                continue
            n += 1
            stack = [(y, x)]
            while stack:
                a, b = stack.pop()
                if (a, b) in seen or not (0 <= a < H and 0 <= b < W) or grid[a][b] != 1:
                    continue
                seen.add((a, b))
                stack += [(a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)]
    return n

print(islands([[1, 1, 0], [0, 0, 0], [0, 1, 1]]))
""", "This is a search through a graph. The same idea finds groups of fraudsters.")
ex("lru", "Build an LRU cache", """
Write a class `LRU(size)` with `get(key)` (gives `None` if it is not there) and `put(key, value)`. If it is full, the entry that was not used for the longest time goes.
""", """
from collections import OrderedDict

class LRU:
    def __init__(self, size):
        self.size = size
        self.data = OrderedDict()
    # your code
""", [["Finds what was put in", "(lambda c: (c.put('a', 1), c.get('a'))[1])(LRU(2)) == 1"], ["Unknown gives None", "LRU(2).get('x') is None"], ["The oldest one goes", "(lambda c: (c.put('a', 1), c.put('b', 2), c.put('c', 3), c.get('a'), c.get('b'))[3:])(LRU(2)) == (None, 2)"], ["Reading keeps it alive", "(lambda c: (c.put('a', 1), c.put('b', 2), c.get('a'), c.put('c', 3), c.get('a'), c.get('b'))[4:])(LRU(2)) == (1, None)"]],
   "`self.data.move_to_end(key)` marks an entry as just used. `self.data.popitem(last=False)` throws out the oldest.", """
from collections import OrderedDict

class LRU:
    def __init__(self, size):
        self.size = size
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.size:
            self.data.popitem(last=False)
""", "A real interview classic, also at large companies.")

# ------------------------------------------------------------------ NumPy
group("np", "NumPy", "Whole tables at once, without loops", need=["numpy"])
ex("np-scale", "Scale to 0 and 1", """
Write `minmax(x)`: the smallest number becomes 0, the largest 1, all others in between. `x` is a NumPy array.
""", """
import numpy as np

def minmax(x):
    # your code
    return x

print(minmax(np.array([10, 20, 40])))
""", [["10, 20, 40", "np.allclose(minmax(np.array([10, 20, 40])), [0, 1/3, 1])"], ["Negative numbers", "np.allclose(minmax(np.array([-5, 5])), [0, 1])"]],
   "`(x - x.min()) / (x.max() - x.min())`. NumPy calculates the whole array at once.", """
import numpy as np

def minmax(x):
    return (x - x.min()) / (x.max() - x.min())

print(minmax(np.array([10, 20, 40])))
""")
ex("np-standard", "Standardise the columns", """
`X` is a table. Each **column** should get the average 0 and the spread 1. Return the new table.
""", """
import numpy as np

def standardise(X):
    # your code
    return X

X = np.array([[1.0, 100.0], [2.0, 300.0], [3.0, 500.0]])
print(standardise(X))
""", [["The averages are 0", "np.allclose(standardise(np.array([[1., 100.], [2., 300.], [3., 500.]])).mean(axis=0), 0)"], ["The spreads are 1", "np.allclose(standardise(np.array([[1., 100.], [2., 300.], [3., 500.]])).std(axis=0), 1)"]],
   "`X.mean(axis=0)` gives one average for each column. NumPy subtracts it from each row by itself.", """
import numpy as np

def standardise(X):
    return (X - X.mean(axis=0)) / X.std(axis=0)

X = np.array([[1.0, 100.0], [2.0, 300.0], [3.0, 500.0]])
print(standardise(X))
""", "In a real project, take mean and spread from the training data only.")
ex("np-softmax", "Softmax for a table", """
Write `softmax(Z)` for a table: each **row** becomes chances with the sum 1. It must also survive large numbers such as 1000.
""", """
import numpy as np

def softmax(Z):
    # your code
    return Z

print(softmax(np.array([[1.0, 2.0, 3.0]])))
""", [["1, 2, 3", "np.allclose(softmax(np.array([[1., 2., 3.]])), [[0.09003057, 0.24472847, 0.66524096]])"], ["Each row has the sum 1", "np.allclose(softmax(np.array([[1., 5.], [0., 0.]])).sum(axis=1), 1)"], ["Large numbers do not explode", "np.allclose(softmax(np.array([[1000., 1000.]])), [[0.5, 0.5]])"]],
   "First subtract the largest number of each row: `Z - Z.max(axis=1, keepdims=True)`. That changes nothing in the result, but `exp` stays small.", """
import numpy as np

def softmax(Z):
    e = np.exp(Z - Z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

print(softmax(np.array([[1.0, 2.0, 3.0]])))
""", "The trick with the maximum is a favourite follow-up question.")
ex("np-distance", "All distances at once", """
`A` has n points, `B` has m points, each as a row. Return an n × m table with the distances. No loops!
""", """
import numpy as np

def distances(A, B):
    # your code
    return None

A = np.array([[0.0, 0.0], [3.0, 4.0]])
B = np.array([[0.0, 0.0], [6.0, 8.0], [3.0, 0.0]])
print(distances(A, B))
""", [["Right shape", "distances(np.zeros((2, 5)), np.zeros((3, 5))).shape == (2, 3)"], ["Right numbers", "np.allclose(distances(np.array([[0., 0.], [3., 4.]]), np.array([[0., 0.], [6., 8.], [3., 0.]])), [[0, 10, 3], [5, 5, 4]])"]],
   "`A[:, None, :] - B[None, :, :]` gives all differences. Square them, sum over the last axis, take the root.", """
import numpy as np

def distances(A, B):
    d = A[:, None, :] - B[None, :, :]
    return np.sqrt((d ** 2).sum(axis=2))

A = np.array([[0.0, 0.0], [3.0, 4.0]])
B = np.array([[0.0, 0.0], [6.0, 8.0], [3.0, 0.0]])
print(distances(A, B))
""", "This is called broadcasting. k-NN, k-means and vector search all need it.")
ex("np-onehot", "One-hot without a loop", """
`y` contains class numbers, for example `[2, 0, 1]`. Return a table with a 1 at the right place in each row. `k` is the number of classes.
""", """
import numpy as np

def one_hot(y, k):
    # your code
    return None

print(one_hot(np.array([2, 0, 1]), 3))
""", [["[2, 0, 1] with 3 classes", "one_hot(np.array([2, 0, 1]), 3).tolist() == [[0, 0, 1], [1, 0, 0], [0, 1, 0]]"], ["Right shape", "one_hot(np.array([0, 0]), 5).shape == (2, 5)"]],
   "`np.eye(k)` is a table with ones on the diagonal. Pick the rows you need: `np.eye(k)[y]`.", """
import numpy as np

def one_hot(y, k):
    return np.eye(k)[y]

print(one_hot(np.array([2, 0, 1]), 3))
""")

# ------------------------------------------------------------------ pandas
TRIPS = 'import pandas as pd\ntrips = pd.DataFrame({"city": ["Pune", "Delhi", "Pune", "Mumbai", "Delhi", "Pune"], "km": [4, 12, 7, 9, None, 3], "fare": [60, 180, 95, 140, 75, 50]})\n'
group("pd", "pandas", "Tables like at work", need=["numpy", "pandas"])
ex("pd-filter", "Filter a table", """
The table `trips` has the columns `city`, `km` and `fare`. Store in `long_trips` all rows with more than 5 km, the most expensive first.
""", """
print(trips)
long_trips = trips
print(long_trips)
""", [["Three rows", "len(long_trips) == 3"], ["The most expensive first", "list(long_trips['fare']) == [180, 140, 95]"]],
   "`trips[trips['km'] > 5]` filters. `.sort_values('fare', ascending=False)` sorts.", """
long_trips = trips[trips["km"] > 5].sort_values("fare", ascending=False)
print(long_trips)
""", setup=TRIPS)
ex("pd-group", "Average for each city", """
Store in `per_city` the average `fare` for each city, as a Series with the city as the index.
""", """
per_city = None
print(per_city)
""", [["Pune", "abs(per_city['Pune'] - 68.3333) < 0.01"], ["Delhi", "abs(per_city['Delhi'] - 127.5) < 0.01"], ["Three cities", "len(per_city) == 3"]],
   "`trips.groupby('city')['fare'].mean()`", """
per_city = trips.groupby("city")["fare"].mean()
print(per_city)
""", "GROUP BY in SQL, groupby in pandas: the same idea.", setup=TRIPS)
ex("pd-missing", "Fill the gaps", """
One `km` value is missing. Fill it with the **median** of the column. Store the finished table in `clean`, and leave `trips` as it is.
""", """
print(trips["km"].isna().sum(), "value is missing")
clean = trips
print(clean)
""", [["Nothing is missing any more", "clean['km'].isna().sum() == 0"], ["The median was used", "clean.loc[4, 'km'] == 7"], ["The old table is unchanged", "trips['km'].isna().sum() == 1"]],
   "First make a copy: `clean = trips.copy()`. Then `clean['km'] = clean['km'].fillna(clean['km'].median())`.", """
clean = trips.copy()
clean["km"] = clean["km"].fillna(clean["km"].median())
print(clean)
""", setup=TRIPS)
ex("pd-feature", "A new feature", """
Add a column `per_km` to `trips`: fare divided by km. Then store the city with the highest price for one kilometre in `expensive`.
""", """
# your code
expensive = ""
print(expensive)
""", [["The column exists", "'per_km' in trips.columns"], ["Right values", "abs(trips.loc[0, 'per_km'] - 15) < 1e-9"], ["The most expensive one", "expensive == 'Pune'"]],
   "`trips['per_km'].idxmax()` gives the row with the largest value. `trips.loc[row, 'city']` gives its city.", """
trips["per_km"] = trips["fare"] / trips["km"]
expensive = trips.loc[trips["per_km"].idxmax(), "city"]
print(expensive)
""", setup=TRIPS)

# ------------------------------------------------------------------ SQL
SHOP = """CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'Asha','Pune'),(2,'Ravi','Delhi'),(3,'Meera','Pune'),(4,'Kabir','Mumbai'),(5,'Zoya','Delhi');
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, item TEXT, amount INTEGER, day TEXT);
INSERT INTO orders VALUES (1,1,'chai',20,'2026-01-03'),(2,2,'book',450,'2026-01-03'),(3,1,'lamp',900,'2026-01-05'),(4,3,'chai',20,'2026-01-06'),(5,2,'pen',30,'2026-01-09'),(6,5,'lamp',900,'2026-02-01'),(7,1,'book',450,'2026-02-02'),(8,3,'phone',12000,'2026-02-10');
"""
TABLES = [{"n": "customers", "c": ["id", "name", "city"], "r": [[1, "Asha", "Pune"], [2, "Ravi", "Delhi"], [3, "Meera", "Pune"], [4, "Kabir", "Mumbai"], [5, "Zoya", "Delhi"]]},
          {"n": "orders", "c": ["id", "customer_id", "item", "amount", "day"], "r": [[1, 1, "chai", 20, "2026-01-03"], [2, 2, "book", 450, "2026-01-03"], [3, 1, "lamp", 900, "2026-01-05"], [4, 3, "chai", 20, "2026-01-06"], [5, 2, "pen", 30, "2026-01-09"], [6, 5, "lamp", 900, "2026-02-01"], [7, 1, "book", 450, "2026-02-02"], [8, 3, "phone", 12000, "2026-02-10"]]}]
group("sql", "SQL", "Ask a small shop database", sql=1)


def sql(xid, title, q, code, hint, sol, after=None, ordered=0): ex(xid, title, q, code, [], hint, sol, after, setup=SHOP, data=TABLES, **({"ordered": 1} if ordered else {}))


sql("sql-where", "Large orders", "Show `item` and `amount` of all orders over 400 rupees, the largest first.", "SELECT item, amount\nFROM orders\n", "`WHERE amount > 400` filters, `ORDER BY amount DESC` sorts from large to small.",
    "SELECT item, amount\nFROM orders\nWHERE amount > 400\nORDER BY amount DESC", ordered=1)
sql("sql-count", "How many in each city?", "Show each `city` and the number of its customers.", "SELECT city\nFROM customers\n", "`COUNT(*)` counts, `GROUP BY city` makes one row for each city.",
    "SELECT city, COUNT(*)\nFROM customers\nGROUP BY city")
sql("sql-join", "Who bought what?", "Show the `name` of the customer and the `item` for every order.", "SELECT name, item\nFROM orders\n", "`JOIN customers ON customers.id = orders.customer_id`",
    "SELECT name, item\nFROM orders\nJOIN customers ON customers.id = orders.customer_id")
sql("sql-sum", "Best customers", "Show `name` and the total `amount` of each customer who has ordered something, the highest total first.", "SELECT name\nFROM customers\n", "Join both tables, then `SUM(amount)`, `GROUP BY` the customer, `ORDER BY SUM(amount) DESC`.",
    "SELECT name, SUM(amount)\nFROM customers\nJOIN orders ON orders.customer_id = customers.id\nGROUP BY customers.id\nORDER BY SUM(amount) DESC", ordered=1)
sql("sql-left", "Who has never ordered?", "Show the `name` of all customers without any order.", "SELECT name\nFROM customers\n", "`LEFT JOIN orders …` keeps customers without orders. Their order columns are `NULL`. So: `WHERE orders.id IS NULL`.",
    "SELECT name\nFROM customers\nLEFT JOIN orders ON orders.customer_id = customers.id\nWHERE orders.id IS NULL", "One of the most common SQL interview questions of all.")
sql("sql-having", "Only frequent buyers", "Show the `name` of customers with at least 2 orders, and how many they have.", "SELECT name\nFROM customers\n", "`WHERE` filters rows **before** grouping, `HAVING` filters groups **after** it: `HAVING COUNT(*) >= 2`.",
    "SELECT name, COUNT(*)\nFROM customers\nJOIN orders ON orders.customer_id = customers.id\nGROUP BY customers.id\nHAVING COUNT(*) >= 2")
sql("sql-second", "The second most expensive", "Show the second highest **different** `amount` in `orders`. (Two orders of 900 count as one amount.)", "SELECT MAX(amount)\nFROM orders\n", "Take the largest amount that is smaller than the largest: `WHERE amount < (SELECT MAX(amount) FROM orders)`.",
    "SELECT MAX(amount)\nFROM orders\nWHERE amount < (SELECT MAX(amount) FROM orders)", "Another way: `SELECT DISTINCT amount … ORDER BY amount DESC LIMIT 1 OFFSET 1`.")
sql("sql-window", "The first order of each person", "Show `name`, `item` and `day` of the **first** order of each customer. Use a window function.", "SELECT name, item, day\nFROM orders\nJOIN customers ON customers.id = customer_id\n", "Number the orders of each customer: `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) AS n`. Put this into an inner query and keep `n = 1`.",
    "SELECT name, item, day\nFROM (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day) AS n\n  FROM orders\n)\nJOIN customers ON customers.id = customer_id\nWHERE n = 1", "Window functions separate good from very good SQL answers.")
sql("sql-month", "Income for each month", "Show each month as `2026-01` and the total `amount` of that month.", "SELECT day, amount\nFROM orders\n", "`substr(day, 1, 7)` cuts out the first seven characters: year and month.",
    "SELECT substr(day, 1, 7), SUM(amount)\nFROM orders\nGROUP BY substr(day, 1, 7)")

# ------------------------------------------------------------------ ML by hand
group("ml", "Machine learning by hand", "Often asked: write it without a library", need=["numpy"])
ex("ml-pr", "Precision and recall", """
`truth` and `guess` are lists of 0 and 1. Return `(precision, recall)`. If you would divide by zero, return 0 for that part.
""", """
def precision_recall(truth, guess):
    # your code
    return 0, 0

print(precision_recall([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]))
""", [["The example", "all(abs(a - b) < 1e-9 for a, b in zip(precision_recall([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]), (2/3, 2/3)))"], ["No alarms at all", "tuple(precision_recall([1, 0], [0, 0])) == (0, 0)"], ["Perfect", "tuple(precision_recall([1, 0], [1, 0])) == (1, 1)"]],
   "tp: truth 1 and guess 1. fp: truth 0, guess 1. fn: truth 1, guess 0. Precision = tp / (tp + fp), recall = tp / (tp + fn).", """
def precision_recall(truth, guess):
    tp = sum(t == 1 and g == 1 for t, g in zip(truth, guess))
    fp = sum(t == 0 and g == 1 for t, g in zip(truth, guess))
    fn = sum(t == 1 and g == 0 for t, g in zip(truth, guess))
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    return precision, recall

print(precision_recall([1, 1, 0, 0, 1], [1, 0, 1, 0, 1]))
""")
ex("ml-gd", "Gradient descent", """
Find the line `y = w * x` for the data. Start with `w = 0`, and do 100 steps. The gradient of the squared error is the average of `2 * (w * x - y) * x`.
Return `w`.
""", """
import numpy as np

def fit(x, y, lr=0.05, steps=100):
    w = 0.0
    # your code
    return w

x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 6.0])
print(fit(x, y))
""", [["Finds the slope 2", "abs(fit(np.array([1., 2., 3.]), np.array([2., 4., 6.])) - 2) < 1e-3"], ["Finds the slope −0.5", "abs(fit(np.array([1., 2., 3.]), np.array([-.5, -1., -1.5])) + 0.5) < 1e-3"], ["Without steps it stays 0", "fit(np.array([1.]), np.array([1.]), steps=0) == 0"]],
   "In a loop: `g = np.mean(2 * (w * x - y) * x)`, then `w -= lr * g`.", """
import numpy as np

def fit(x, y, lr=0.05, steps=100):
    w = 0.0
    for _ in range(steps):
        g = np.mean(2 * (w * x - y) * x)
        w -= lr * g
    return w

x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 6.0])
print(fit(x, y))
""", "The same loop trains the largest language models, only with billions of numbers instead of one.")
ex("ml-knn", "k nearest neighbours", """
`X` holds points as rows, `labels` their classes. Return the most common class among the `k` points that are nearest to `p`.
""", """
import numpy as np
from collections import Counter

def knn(X, labels, p, k=3):
    # your code
    return None

X = np.array([[0, 0], [0, 1], [1, 0], [5, 5], [6, 5]])
print(knn(X, ["tea", "tea", "tea", "auto", "auto"], np.array([0.5, 0.5])))
""", [["Near the tea points", "knn(np.array([[0, 0], [0, 1], [1, 0], [5, 5], [6, 5]]), ['tea', 'tea', 'tea', 'auto', 'auto'], np.array([.5, .5])) == 'tea'"], ["k = 1", "knn(np.array([[0, 0], [0, 1], [1, 0], [5, 5], [6, 5]]), ['tea', 'tea', 'tea', 'auto', 'auto'], np.array([5, 4]), k=1) == 'auto'"]],
   "Distances: `((X - p) ** 2).sum(axis=1)`. The nearest: `np.argsort(d)[:k]`. Then count the labels.", """
import numpy as np
from collections import Counter

def knn(X, labels, p, k=3):
    d = ((X - p) ** 2).sum(axis=1)
    near = np.argsort(d)[:k]
    return Counter(labels[i] for i in near).most_common(1)[0][0]

X = np.array([[0, 0], [0, 1], [1, 0], [5, 5], [6, 5]])
print(knn(X, ["tea", "tea", "tea", "auto", "auto"], np.array([0.5, 0.5])))
""")
ex("ml-kmeans", "One step of k-means", """
`X` holds points, `C` the centres. Give each point its nearest centre, then move each centre to the average of its points. Return the new centres.
""", """
import numpy as np

def kmeans_step(X, C):
    # your code
    return C

X = np.array([[0.0, 0.0], [0.0, 2.0], [10.0, 10.0], [10.0, 12.0]])
print(kmeans_step(X, np.array([[1.0, 1.0], [9.0, 9.0]])))
""", [["Both centres move", "np.allclose(kmeans_step(np.array([[0., 0.], [0., 2.], [10., 10.], [10., 12.]]), np.array([[1., 1.], [9., 9.]])), [[0, 1], [10, 11]])"], ["Same shape", "kmeans_step(np.random.rand(20, 3), np.random.rand(2, 3)).shape == (2, 3)"]],
   "Distances of all points to all centres: `((X[:, None] - C[None]) ** 2).sum(axis=2)`. `argmin(axis=1)` gives the nearest. If a centre has no points, leave it where it is.", """
import numpy as np

def kmeans_step(X, C):
    who = ((X[:, None] - C[None]) ** 2).sum(axis=2).argmin(axis=1)
    return np.array([X[who == j].mean(axis=0) if (who == j).any() else C[j] for j in range(len(C))])

X = np.array([[0.0, 0.0], [0.0, 2.0], [10.0, 10.0], [10.0, 12.0]])
print(kmeans_step(X, np.array([[1.0, 1.0], [9.0, 9.0]])))
""", "Repeat this step until nothing moves any more, and you have k-means.")
ex("ml-xent", "Cross-entropy", """
`P` holds the predicted chances (one row for each example), `y` the right classes. Return the average of minus the log of the chance for the right class. If the model gave the right class a chance of 0, the result must be a big number, but not infinite.
""", """
import numpy as np

def cross_entropy(P, y):
    # your code
    return 0.0

P = np.array([[0.7, 0.2, 0.1], [0.1, 0.8, 0.1]])
print(cross_entropy(P, np.array([0, 1])))
""", [["The example", "abs(cross_entropy(np.array([[.7, .2, .1], [.1, .8, .1]]), np.array([0, 1])) - 0.2899092) < 1e-5"], ["Sure and right: 0", "abs(cross_entropy(np.array([[1., 0.]]), np.array([0]))) < 1e-9"], ["Never infinite", "np.isfinite(cross_entropy(np.array([[1., 0.]]), np.array([1])))"]],
   "`P[np.arange(len(y)), y]` picks the chance of the right class in each row. Use `np.clip(…, 1e-12, 1)` so that you never take the log of 0.", """
import numpy as np

def cross_entropy(P, y):
    right = P[np.arange(len(y)), y]
    return -np.log(np.clip(right, 1e-12, 1)).mean()

P = np.array([[0.7, 0.2, 0.1], [0.1, 0.8, 0.1]])
print(cross_entropy(P, np.array([0, 1])))
""")
ex("ml-attention", "Attention in five lines", """
Write scaled dot-product attention: scores = `Q @ K.T / sqrt(d)`, softmax for each row, then times `V`. `d` is the number of columns of `K`.
Return the result **and** the weights.
""", """
import numpy as np

def attention(Q, K, V):
    # your code
    return None, None

Q = np.array([[1.0, 0.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0]])
V = np.array([[10.0], [20.0]])
print(attention(Q, K, V))
""", [["The weights have the sum 1", "np.allclose(attention(np.random.rand(3, 4), np.random.rand(5, 4), np.random.rand(5, 2))[1].sum(axis=1), 1)"], ["Right shape", "attention(np.random.rand(3, 4), np.random.rand(5, 4), np.random.rand(5, 2))[0].shape == (3, 2)"], ["Right numbers", "np.allclose(attention(np.array([[1., 0.]]), np.array([[1., 0.], [0., 1.]]), np.array([[10.], [20.]]))[0], [[13.302]], atol=1e-2)"]],
   "Use your softmax from the NumPy exercises. The weights are `softmax(Q @ K.T / np.sqrt(K.shape[1]))`.", """
import numpy as np

def attention(Q, K, V):
    s = Q @ K.T / np.sqrt(K.shape[1])
    e = np.exp(s - s.max(axis=1, keepdims=True))
    w = e / e.sum(axis=1, keepdims=True)
    return w @ V, w

Q = np.array([[1.0, 0.0]])
K = np.array([[1.0, 0.0], [0.0, 1.0]])
V = np.array([[10.0], [20.0]])
print(attention(Q, K, V))
""", "Five lines, and the heart of almost every large language model.")

# ------------------------------------------------------------------ LLM apps
group("llm", "Building blocks of LLM apps", "The code behind RAG, agents and evals", need=["numpy"])
ex("llm-chunk", "Cut a text with overlap", """
Write `chunks(words, size, overlap)`. It returns pieces with `size` words. Each piece starts with the last `overlap` words of the piece before. Stop as soon as the end of the text is reached.
""", """
def chunks(words, size, overlap):
    # your code
    return []

print(chunks(list("abcdefgh"), 4, 1))
""", [["abcdefgh, size 4, overlap 1", "[''.join(c) for c in chunks(list('abcdefgh'), 4, 1)] == ['abcd', 'defg', 'gh']"], ["Without overlap", "[''.join(c) for c in chunks(list('abcdef'), 3, 0)] == ['abc', 'def']"], ["Short text", "chunks(['a'], 4, 1) == [['a']]"], ["Empty text", "chunks([], 4, 1) == []"]],
   "The start moves forward by `size - overlap` each time. Stop when `start + size` has reached the end.", """
def chunks(words, size, overlap):
    out, start = [], 0
    while start < len(words):
        out.append(words[start:start + size])
        if start + size >= len(words):
            break
        start += size - overlap
    return out

print(chunks(list("abcdefgh"), 4, 1))
""")
ex("llm-search", "Vector search", """
`D` holds one vector for each document (rows), `q` is the vector of the question. Return the numbers of the `k` most similar documents by **cosine similarity**, the best first.
""", """
import numpy as np

def search(D, q, k=2):
    # your code
    return []

D = np.array([[1.0, 0.0], [0.7, 0.7], [0.0, 5.0]])
print(search(D, np.array([0.9, 0.1])))
""", [["The two best", "list(search(np.array([[1., 0.], [.7, .7], [0., 5.]]), np.array([.9, .1]))) == [0, 1]"], ["Length must not matter", "list(search(np.array([[1., 0.], [.7, .7], [0., 5.]]), np.array([0., 1.]), k=1)) == [2]"], ["Scaling the question changes nothing", "list(search(np.array([[1., 0.], [.7, .7], [0., 5.]]), np.array([9., 1.]))) == [0, 1]"]],
   "Cosine = dot product divided by both lengths. `np.linalg.norm(D, axis=1)` gives the lengths of all documents. `np.argsort(-s)[:k]` gives the best ones.", """
import numpy as np

def search(D, q, k=2):
    s = D @ q / (np.linalg.norm(D, axis=1) * np.linalg.norm(q))
    return np.argsort(-s)[:k]

D = np.array([[1.0, 0.0], [0.7, 0.7], [0.0, 5.0]])
print(search(D, np.array([0.9, 0.1])))
""", "A vector database does the same, only with an index for millions of vectors.")
ex("llm-rrf", "Mix two result lists", """
Reciprocal rank fusion: each document gets `1 / (60 + place)` from each list in which it appears (the first place is 1). Return the documents, the highest sum first.
""", """
def rrf(lists):
    # your code
    return []

print(rrf([["b", "a", "c"], ["c", "b", "d"]]))
""", [["b wins", "rrf([['b', 'a', 'c'], ['c', 'b', 'd']])[0] == 'b'"], ["All documents appear once", "sorted(rrf([['b', 'a', 'c'], ['c', 'b', 'd']])) == ['a', 'b', 'c', 'd']"], ["One list stays as it is", "rrf([['x', 'y']]) == ['x', 'y']"]],
   "Use a dictionary for the sums and `enumerate(one_list, start=1)` for the places.", """
def rrf(lists):
    score = {}
    for l in lists:
        for place, doc in enumerate(l, start=1):
            score[doc] = score.get(doc, 0) + 1 / (60 + place)
    return sorted(score, key=score.get, reverse=True)

print(rrf([["b", "a", "c"], ["c", "b", "d"]]))
""")
ex("llm-recall", "Measure the search", """
Write `recall_at_k(found, right, k)`: `found` is the list of results, `right` the set of useful documents. What share of the useful ones is among the first `k`?
""", """
def recall_at_k(found, right, k):
    # your code
    return 0

print(recall_at_k(["a", "x", "b", "y", "c"], {"a", "b", "c", "d"}, 3))
""", [["2 of 4", "recall_at_k(['a', 'x', 'b', 'y', 'c'], {'a', 'b', 'c', 'd'}, 3) == 0.5"], ["k = 5", "recall_at_k(['a', 'x', 'b', 'y', 'c'], {'a', 'b', 'c', 'd'}, 5) == 0.75"], ["Nothing found", "recall_at_k([], {'a'}, 3) == 0"]],
   "`len(set(found[:k]) & right) / len(right)`", """
def recall_at_k(found, right, k):
    return len(set(found[:k]) & right) / len(right)

print(recall_at_k(["a", "x", "b", "y", "c"], {"a", "b", "c", "d"}, 3))
""")
ex("llm-tools", "Run a tool call, safely", """
The model has written a request as JSON, for example `{"tool": "add", "input": {"a": 2, "b": 3}}`. Write `run(text, tools)`:
It returns the result of the tool. If the JSON is broken, return `"error: not JSON"`. If the tool does not exist, return `"error: unknown tool"`.
""", """
import json

def run(text, tools):
    # your code
    return None

tools = {"add": lambda a, b: a + b}
print(run('{"tool": "add", "input": {"a": 2, "b": 3}}', tools))
""", [["add gives 5", "run('{\"tool\": \"add\", \"input\": {\"a\": 2, \"b\": 3}}', {'add': lambda a, b: a + b}) == 5"], ["Broken JSON", "run('add 2 and 3', {'add': lambda a, b: a + b}) == 'error: not JSON'"], ["Unknown tool", "run('{\"tool\": \"delete_all\", \"input\": {}}', {'add': lambda a, b: a + b}) == 'error: unknown tool'"]],
   "`json.loads` raises a `ValueError` for broken text. `tools[name](**inputs)` calls the function with the inputs by name.", """
import json

def run(text, tools):
    try:
        call = json.loads(text)
    except ValueError:
        return "error: not JSON"
    if call.get("tool") not in tools:
        return "error: unknown tool"
    return tools[call["tool"]](**call["input"])

tools = {"add": lambda a, b: a + b}
print(run('{"tool": "add", "input": {"a": 2, "b": 3}}', tools))
""", "The clear error text is sent back to the model, so that it can correct itself.")
ex("llm-bpe", "One step of BPE", """
How a tokenizer is born: find the most common neighbouring pair in a list of tokens and glue it together everywhere. If two pairs are equally common, take the one that appears first.
""", """
def merge_step(tokens):
    # your code
    return tokens

print(merge_step(list("banana")))
""", [["banana", "merge_step(list('banana')) == ['b', 'an', 'an', 'a']"], ["Next round", "merge_step(['b', 'an', 'an', 'a']) == ['ban', 'an', 'a']"], ["Too short", "merge_step(['a']) == ['a']"]],
   "Count the pairs with `Counter(zip(tokens, tokens[1:]))`. `max(count, key=count.get)` takes the first of the most common ones. Then go through the list once and glue.", """
from collections import Counter

def merge_step(tokens):
    count = Counter(zip(tokens, tokens[1:]))
    if not count:
        return tokens
    best = max(count, key=count.get)
    out, i = [], 0
    while i < len(tokens):
        if tuple(tokens[i:i + 2]) == best:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

print(merge_step(list("banana")))
""", "Do this 50,000 times on a large text, and you have the tokenizer of a language model.")

out = HERE / "lessons" / "extra" / "lab.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(G, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(G)} groups, {sum(len(g['x']) for g in G)} exercises, {out.stat().st_size // 1024} KB")

if "--test" in sys.argv:
    # the same Python that the phone runs, taken out of pyworker.js
    js = (HERE / "site" / "js" / "pyworker.js").read_text(encoding="utf-8")
    ns = {}
    exec(re.search(r"runPythonAsync\(`(.*?)`\)", js, re.S)[1].replace("\\\\n", "\\n"), ns)
    bad = 0
    for g in G:
        if any(__import__("importlib.util").util.find_spec(m) is None for m in g.get("need", [])):
            print("  skipped here, module missing:", g["id"]); continue
        for x in g["x"]:
            for name, src in (("solution", x["sol"]), ("start", x["code"])):
                r = json.loads(ns["_sql"](src, x["setup"], x["sol"], x.get("ordered")) if g.get("sql") else ns["_go"](src, x["tests"], x.get("setup", "")))
                good = bool(r["tests"]) and all(t[1] for t in r["tests"]) and not r["err"]
                if name == "solution" and not good: bad += 1; print("SOLUTION FAILS", x["id"], r["err"], r["tests"])
                if name == "start" and good: bad += 1; print("ALREADY SOLVED AT THE START", x["id"])
    print("lab check:", "all right" if not bad else f"{bad} problems"); sys.exit(1 if bad else 0)
