import assert from 'node:assert/strict'
import { test } from 'node:test'
import { applyDirectDiscount } from './directDiscount.ts'

test('takes 15% off a round price', () => {
  assert.deepEqual(applyDirectDiscount(2000, 15), { discount: 300, total: 1700 })
})

test('rounds the final price down to a whole shekel, in the guest’s favour', () => {
  assert.deepEqual(applyDirectDiscount(1650, 15), { discount: 248, total: 1402 })
})

test('the discount and the final price always add up, and the guest never gets less than promised', () => {
  for (let agorot = 100; agorot <= 1_000_000; agorot += 37) {
    const { discount, total } = applyDirectDiscount(agorot / 100, 15)
    assert.equal(Math.round(discount * 100) + total * 100, agorot)
    assert.ok(Number.isInteger(total))
    assert.ok(total * 100 <= agorot * 0.85 + 1e-6)
    assert.ok(agorot * 0.85 - total * 100 < 100)
  }
})

test('0 percent leaves the price as it is', () => {
  assert.deepEqual(applyDirectDiscount(1650.5, 0), { discount: 0, total: 1650.5 })
})
