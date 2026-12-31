/** §4。本文の幅。最大 1200px で、画面の中央に置く。画面の上に張り付く持ち分の 1 行も同じ幅にそろえる */
export const BODY_WIDTH = 'mx-auto max-w-[1200px]'

/**
 * §4。PC の左右 2 列。幅の比は左 3：右 2。
 * 四半期の節と、持ち分のカード・長めの休暇の 1 行の段で同じ値を使い、列の端をそろえる
 */
export const PC_SPLIT = 'lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6'
