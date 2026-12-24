// One correct solution for every problem, written in JavaScript.
// These are only used by backend/tests/referenceSolutions.test.js
// to prove every test case in problems.js has the right expected
// output. Run them with: cd backend && npm test
// They are never sent to the frontend.

const REFERENCE_SOLUTIONS = {
  "two-sum": (nums, target) => {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
      if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
      seen.set(nums[i], i);
    }
    return [];
  },
  "maximum-subarray": (nums) => {
    let best = nums[0];
    let current = nums[0];
    for (let i = 1; i < nums.length; i++) {
      current = Math.max(nums[i], current + nums[i]);
      best = Math.max(best, current);
    }
    return best;
  },
  "best-time-to-buy-and-sell-stock": (prices) => {
    let minPrice = prices[0];
    let best = 0;
    for (const price of prices) {
      minPrice = Math.min(minPrice, price);
      best = Math.max(best, price - minPrice);
    }
    return best;
  },
  "contains-duplicate": (nums) => new Set(nums).size !== nums.length,
  "product-of-array-except-self": (nums) => {
    const answer = new Array(nums.length).fill(1);
    let left = 1;
    for (let i = 0; i < nums.length; i++) {
      answer[i] = left;
      left *= nums[i];
    }
    let right = 1;
    for (let i = nums.length - 1; i >= 0; i--) {
      answer[i] *= right;
      right *= nums[i];
    }
    return answer;
  },
  "move-zeroes": (nums) => {
    const answer = nums.filter((n) => n !== 0);
    while (answer.length < nums.length) answer.push(0);
    return answer;
  },
  "majority-element": (nums) => {
    let candidate = nums[0];
    let count = 0;
    for (const n of nums) {
      if (count === 0) candidate = n;
      count += n === candidate ? 1 : -1;
    }
    return candidate;
  },
  "rotate-array": (nums, k) => {
    const n = nums.length;
    k %= n;
    return [...nums.slice(n - k), ...nums.slice(0, n - k)];
  },
  "valid-palindrome": (s) => {
    const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
    return clean === clean.split("").reverse().join("");
  },
  "valid-anagram": (s, t) => {
    if (s.length !== t.length) return false;
    const count = new Array(26).fill(0);
    for (const ch of s) count[ch.charCodeAt(0) - 97]++;
    for (const ch of t) count[ch.charCodeAt(0) - 97]--;
    return count.every((c) => c === 0);
  },
  "reverse-string": (s) => s.split("").reverse().join(""),
  "longest-common-prefix": (strs) => {
    let prefix = strs[0] || "";
    for (const word of strs) {
      while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
    }
    return prefix;
  },
  "isomorphic-strings": (s, t) => {
    const mapS = new Map();
    const mapT = new Map();
    for (let i = 0; i < s.length; i++) {
      if (mapS.has(s[i]) && mapS.get(s[i]) !== t[i]) return false;
      if (mapT.has(t[i]) && mapT.get(t[i]) !== s[i]) return false;
      mapS.set(s[i], t[i]);
      mapT.set(t[i], s[i]);
    }
    return true;
  },
  "roman-to-integer": (s) => {
    const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const current = values[s[i]];
      const next = values[s[i + 1]] || 0;
      total += current < next ? -current : current;
    }
    return total;
  },
  "first-unique-character": (s) => {
    const count = {};
    for (const ch of s) count[ch] = (count[ch] || 0) + 1;
    for (let i = 0; i < s.length; i++) if (count[s[i]] === 1) return i;
    return -1;
  },
  "binary-search": (nums, target) => {
    let low = 0;
    let high = nums.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] === target) return mid;
      if (nums[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    return -1;
  },
  "search-insert-position": (nums, target) => {
    let low = 0;
    let high = nums.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] < target) low = mid + 1;
      else high = mid;
    }
    return low;
  },
  "first-and-last-position": (nums, target) => {
    const find = (goLeft) => {
      let low = 0;
      let high = nums.length - 1;
      let answer = -1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (nums[mid] === target) {
          answer = mid;
          if (goLeft) high = mid - 1;
          else low = mid + 1;
        } else if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
      }
      return answer;
    };
    return [find(true), find(false)];
  },
  "search-in-rotated-sorted-array": (nums, target) => {
    let low = 0;
    let high = nums.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] === target) return mid;
      if (nums[low] <= nums[mid]) {
        if (nums[low] <= target && target < nums[mid]) high = mid - 1;
        else low = mid + 1;
      } else {
        if (nums[mid] < target && target <= nums[high]) low = mid + 1;
        else high = mid - 1;
      }
    }
    return -1;
  },
  "find-minimum-in-rotated-array": (nums) => {
    let low = 0;
    let high = nums.length - 1;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] > nums[high]) low = mid + 1;
      else high = mid;
    }
    return nums[low];
  },
  "koko-eating-bananas": (piles, h) => {
    const hoursNeeded = (speed) =>
      piles.reduce((sum, pile) => sum + Math.ceil(pile / speed), 0);
    let low = 1;
    let high = Math.max(...piles);
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (hoursNeeded(mid) <= h) high = mid;
      else low = mid + 1;
    }
    return low;
  },
  "sqrt-x": (x) => {
    let low = 0;
    let high = x;
    let answer = 0;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (mid * mid <= x) {
        answer = mid;
        low = mid + 1;
      } else high = mid - 1;
    }
    return answer;
  },
  "maximum-sum-subarray-of-size-k": (nums, k) => {
    let windowSum = 0;
    for (let i = 0; i < k; i++) windowSum += nums[i];
    let best = windowSum;
    for (let i = k; i < nums.length; i++) {
      windowSum += nums[i] - nums[i - k];
      best = Math.max(best, windowSum);
    }
    return best;
  },
  "longest-substring-without-repeating": (s) => {
    const lastSeen = new Map();
    let left = 0;
    let best = 0;
    for (let right = 0; right < s.length; right++) {
      if (lastSeen.has(s[right])) left = Math.max(left, lastSeen.get(s[right]) + 1);
      lastSeen.set(s[right], right);
      best = Math.max(best, right - left + 1);
    }
    return best;
  },
  "longest-repeating-character-replacement": (s, k) => {
    const count = new Array(26).fill(0);
    let left = 0;
    let maxCount = 0;
    let best = 0;
    for (let right = 0; right < s.length; right++) {
      maxCount = Math.max(maxCount, ++count[s.charCodeAt(right) - 65]);
      while (right - left + 1 - maxCount > k) {
        count[s.charCodeAt(left) - 65]--;
        left++;
      }
      best = Math.max(best, right - left + 1);
    }
    return best;
  },
  "minimum-size-subarray-sum": (target, nums) => {
    let left = 0;
    let sum = 0;
    let best = Infinity;
    for (let right = 0; right < nums.length; right++) {
      sum += nums[right];
      while (sum >= target) {
        best = Math.min(best, right - left + 1);
        sum -= nums[left++];
      }
    }
    return best === Infinity ? 0 : best;
  },
  "subarray-sum-equals-k": (nums, k) => {
    const seen = new Map([[0, 1]]);
    let prefix = 0;
    let answer = 0;
    for (const n of nums) {
      prefix += n;
      answer += seen.get(prefix - k) || 0;
      seen.set(prefix, (seen.get(prefix) || 0) + 1);
    }
    return answer;
  },
  "two-sum-ii": (numbers, target) => {
    let left = 0;
    let right = numbers.length - 1;
    while (left < right) {
      const sum = numbers[left] + numbers[right];
      if (sum === target) return [left + 1, right + 1];
      if (sum < target) left++;
      else right--;
    }
    return [];
  },
  "container-with-most-water": (height) => {
    let left = 0;
    let right = height.length - 1;
    let best = 0;
    while (left < right) {
      best = Math.max(best, (right - left) * Math.min(height[left], height[right]));
      if (height[left] < height[right]) left++;
      else right--;
    }
    return best;
  },
  "trapping-rain-water": (height) => {
    let left = 0;
    let right = height.length - 1;
    let leftMax = 0;
    let rightMax = 0;
    let water = 0;
    while (left < right) {
      if (height[left] < height[right]) {
        leftMax = Math.max(leftMax, height[left]);
        water += leftMax - height[left];
        left++;
      } else {
        rightMax = Math.max(rightMax, height[right]);
        water += rightMax - height[right];
        right--;
      }
    }
    return water;
  },
};

module.exports = { REFERENCE_SOLUTIONS };
