package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.model.Tier;
import org.springframework.stereotype.Service;

/**
 * Perhitungan poin pelanggan. Fungsi murni: semua input lewat parameter, tanpa akses database.
 */
@Service
public class PoinService {

    /**
     * poin = floor(total / 10.000) x pengali tier + (total >= 200.000 ? 5 : 0).
     * Tier ditentukan dari total poin SEBELUM transaksi. Bonus tidak ikut dikali.
     */
    public long hitungPoin(long total, long totalPoinSebelumnya) {
        long poinDasar = total / AturanBisnis.PEMBAGI_POIN;
        long poin;
        if (totalPoinSebelumnya >= AturanBisnis.BATAS_POIN_GOLD) {
            poin = poinDasar * AturanBisnis.PENGALI_TIER_GOLD;
        } else if (totalPoinSebelumnya >= AturanBisnis.BATAS_POIN_SILVER) {
            poin = poinDasar * AturanBisnis.PENGALI_TIER_SILVER;
        } else {
            poin = poinDasar * AturanBisnis.PENGALI_TIER_BASIC;
        }
        if (total >= AturanBisnis.MIN_TOTAL_BONUS_POIN) {
            poin = poin + AturanBisnis.BONUS_POIN;
        }
        return poin;
    }

    /**
     * Menentukan tier dari total poin: BASIC 0-99, SILVER 100-499, GOLD >= 500.
     */
    public Tier tentukanTier(long totalPoin) {
        if (totalPoin >= AturanBisnis.BATAS_POIN_GOLD) {
            return Tier.GOLD;
        }
        if (totalPoin >= AturanBisnis.BATAS_POIN_SILVER) {
            return Tier.SILVER;
        }
        return Tier.BASIC;
    }

    /**
     * Pengali poin untuk tier: BASIC x1, SILVER x2, GOLD x3.
     */
    public int pengaliTier(Tier tier) {
        if (tier == Tier.GOLD) {
            return AturanBisnis.PENGALI_TIER_GOLD;
        }
        if (tier == Tier.SILVER) {
            return AturanBisnis.PENGALI_TIER_SILVER;
        }
        return AturanBisnis.PENGALI_TIER_BASIC;
    }

    /**
     * Tier berikutnya: BASIC -> SILVER, SILVER -> GOLD, GOLD -> null.
     */
    public Tier tierBerikutnya(Tier tier) {
        if (tier == Tier.BASIC) {
            return Tier.SILVER;
        }
        if (tier == Tier.SILVER) {
            return Tier.GOLD;
        }
        return null;
    }

    /**
     * Poin yang masih dibutuhkan untuk mencapai tier berikutnya (0 bila sudah GOLD).
     */
    public long poinMenujuTierBerikutnya(long totalPoin) {
        if (totalPoin < AturanBisnis.BATAS_POIN_SILVER) {
            return AturanBisnis.BATAS_POIN_SILVER - totalPoin;
        }
        if (totalPoin < AturanBisnis.BATAS_POIN_GOLD) {
            return AturanBisnis.BATAS_POIN_GOLD - totalPoin;
        }
        return 0L;
    }
}
