// src/components/RoleAuthScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { IRAN_PROVINCES } from '../data/iranLocations';
import { ChosenRole, INTRO_THEME } from './BabaBarghiIntro';

export type AvatarOptionKey = 'sun' | 'leaf' | 'bolt' | 'star';

export interface ParentAccountData {
  fullName: string;
  phone: string;
  homeTitle: string;
  province: string;
  county: string;
}

export interface MemberSignInData {
  displayName: string;
  simpleCode: string;
  avatarKey: AvatarOptionKey;
}

const AVATAR_CHOICES: {
  key: AvatarOptionKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'sun', label: 'آفتاب', icon: 'sunny-outline' },
  { key: 'leaf', label: 'برگ سبز', icon: 'leaf-outline' },
  { key: 'bolt', label: 'جرقه', icon: 'flash-outline' },
  { key: 'star', label: 'ستاره', icon: 'star-outline' },
];

interface Props {
  role: ChosenRole;
  initialParent: ParentAccountData;
  initialMember: MemberSignInData;
  onBackToIntro: () => void;
  onCompleteParent: (data: ParentAccountData) => void;
  onCompleteMember: (data: MemberSignInData) => void;
  topInset: number;
  bottomInset: number;
}

export const RoleAuthScreen: React.FC<Props> = ({
  role,
  initialParent,
  initialMember,
  onBackToIntro,
  onCompleteParent,
  onCompleteMember,
  topInset,
  bottomInset,
}) => {
  const safeProvinces = Array.isArray(IRAN_PROVINCES) ? IRAN_PROVINCES : [];

  const [fullName, setFullName] = useState(initialParent.fullName || '');
  const [phone, setPhone] = useState(initialParent.phone || '');
  const [homeTitle, setHomeTitle] = useState(initialParent.homeTitle || 'خانه ما');
  const [province, setProvince] = useState(
    initialParent.province || safeProvinces[0]?.province || 'اصفهان'
  );
  const [county, setCounty] = useState(
    initialParent.county || safeProvinces[0]?.counties?.[0] || 'سمیرم'
  );
  const [parentError, setParentError] = useState('');

  const [memberName, setMemberName] = useState(initialMember.displayName || '');
  const [simpleCode, setSimpleCode] = useState(initialMember.simpleCode || '');
  const [avatarKey, setAvatarKey] = useState<AvatarOptionKey>(
    initialMember.avatarKey || 'sun'
  );
  const [memberError, setMemberError] = useState('');

  const counties = useMemo(() => {
    const found = safeProvinces.find((p) => p.province === province);
    return found && Array.isArray(found.counties) ? found.counties : [];
  }, [safeProvinces, province]);

  const handleParentSubmit = () => {
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim().replace(/\D/g, '');
    if (!cleanName) {
      setParentError('نام سرپرست خانواده را وارد کنید.');
      return;
    }
    if (!/^09\d{9}$/.test(cleanPhone)) {
      setParentError('شماره همراه باید با ۰۹ شروع شده و ۱۱ رقم باشد.');
      return;
    }
    setParentError('');
    onCompleteParent({
      fullName: cleanName,
      phone: cleanPhone,
      homeTitle: homeTitle.trim() || 'خانه ما',
      province,
      county: county || counties[0] || '',
    });
  };

  const handleMemberSubmit = () => {
    const cleanMember = memberName.trim();
    if (!cleanMember) {
      setMemberError('یک نام یا لقب ساده برای ورود انتخاب کنید.');
      return;
    }
    setMemberError('');
    onCompleteMember({
      displayName: cleanMember,
      simpleCode: simpleCode.trim(),
      avatarKey,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flexOne}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingTop: topInset + 16,
          paddingBottom: bottomInset + 28,
          paddingHorizontal: 20,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* عنصر ۱: هدر ساده و دکمه تغییر نقش */}
        <View style={styles.topRow}>
          <Text style={styles.screenTitle}>
            {role === 'parent' ? 'ورود سرپرست خانواده' : 'ورود عضو خانواده'}
          </Text>
          <TouchableOpacity style={styles.switchRoleBtn} onPress={onBackToIntro}>
            <Ionicons name="swap-horizontal-outline" size={16} color={INTRO_THEME.ink} />
            <Text style={styles.switchRoleTxt}>تغییر نقش</Text>
          </TouchableOpacity>
        </View>

        {role === 'parent' ? (
          <>
            {/* عنصر ۲: کارت حساب سرپرست و خانه */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>ساخت حساب سرپرست</Text>

              <Text style={styles.label}>نام و نام خانوادگی سرپرست</Text>
              <TextInput
                style={styles.input}
                placeholder="مثال: رضا محمدی"
                placeholderTextColor={INTRO_THEME.muted}
                value={fullName}
                onChangeText={setFullName}
              />

              <Text style={styles.label}>شماره همراه</Text>
              <TextInput
                style={styles.input}
                placeholder="0912..."
                placeholderTextColor={INTRO_THEME.muted}
                keyboardType="phone-pad"
                maxLength={11}
                value={phone}
                onChangeText={(v) => setPhone(v.replace(/\D/g, ''))}
              />

              <Text style={styles.label}>نام خانه</Text>
              <TextInput
                style={styles.input}
                placeholder="مثال: خانه سبز ما"
                placeholderTextColor={INTRO_THEME.muted}
                value={homeTitle}
                onChangeText={setHomeTitle}
              />
            </View>

            {/* عنصر ۳: انتخاب سریع استان و شهرستان */}
            <View style={styles.card}>
              <Text style={styles.label}>استان</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {safeProvinces.map((p) => {
                  const active = p.province === province;
                  return (
                    <TouchableOpacity
                      key={p.province}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => {
                        setProvince(p.province);
                        setCounty(p.counties?.[0] || '');
                      }}
                    >
                      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
                        {p.province}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>شهرستان</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {counties.map((c) => {
                  const active = c === county;
                  return (
                    <TouchableOpacity
                      key={c}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setCounty(c)}
                    >
                      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {parentError ? <Text style={styles.errorTxt}>{parentError}</Text> : null}

            {/* عنصر ۴: دکمه اقدام‌محور اصلی */}
            <TouchableOpacity style={styles.primaryBtn} onPress={handleParentSubmit}>
              <Ionicons name="checkmark-circle-outline" size={20} color={INTRO_THEME.surface} />
              <Text style={styles.primaryBtnTxt}>ساخت حساب خانواده</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* عنصر ۲: انتخاب آواتار ساده */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>آواتار خودت را انتخاب کن</Text>
              <View style={styles.avatarGrid}>
                {AVATAR_CHOICES.map((item) => {
                  const selected = avatarKey === item.key;
                  return (
                    <TouchableOpacity
                      key={item.key}
                      style={[
                        styles.avatarTile,
                        selected && styles.avatarTileSelected,
                      ]}
                      onPress={() => setAvatarKey(item.key)}
                    >
                      <Ionicons
                        name={item.icon}
                        size={26}
                        color={selected ? INTRO_THEME.surface : INTRO_THEME.sage}
                      />
                      <Text
                        style={[
                          styles.avatarLabel,
                          selected && styles.avatarLabelSelected,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* عنصر ۳: نام یا کد ساده عضو */}
            <View style={styles.card}>
              <Text style={styles.label}>نام یا لقب تو</Text>
              <TextInput
                style={styles.input}
                placeholder="مثال: سارا یا آرش"
                placeholderTextColor={INTRO_THEME.muted}
                value={memberName}
                onChangeText={setMemberName}
              />

              <Text style={styles.label}>کد ساده عضو (اختیاری)</Text>
              <TextInput
                style={styles.input}
                placeholder="مثال: 101"
                placeholderTextColor={INTRO_THEME.muted}
                value={simpleCode}
                onChangeText={setSimpleCode}
              />
            </View>

            {memberError ? <Text style={styles.errorTxt}>{memberError}</Text> : null}

            {/* عنصر ۴: دکمه اقدام‌محور عضو */}
            <TouchableOpacity style={styles.secondaryBtn} onPress={handleMemberSubmit}>
              <Ionicons name="play-outline" size={20} color={INTRO_THEME.surface} />
              <Text style={styles.primaryBtnTxt}>ورود به پروفایل من</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flexOne: { flex: 1, backgroundColor: INTRO_THEME.creamBg },
  container: { flex: 1, backgroundColor: INTRO_THEME.creamBg },
  topRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  screenTitle: {
    fontSize: 18,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    writingDirection: 'rtl',
  },
  switchRoleBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: INTRO_THEME.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  switchRoleTxt: {
    fontSize: 12,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    writingDirection: 'rtl',
  },
  card: {
    backgroundColor: INTRO_THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    padding: 16,
    marginBottom: 14,
    shadowColor: INTRO_THEME.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeading: {
    fontSize: 15,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    marginBottom: 6,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  label: {
    fontSize: 12,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    marginTop: 10,
    marginBottom: 6,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  input: {
    backgroundColor: INTRO_THEME.creamBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 14,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  chip: {
    backgroundColor: INTRO_THEME.creamBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginLeft: 8,
  },
  chipActive: {
    backgroundColor: INTRO_THEME.terracotta,
    borderColor: INTRO_THEME.terracotta,
  },
  chipTxt: {
    fontSize: 12,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.ink,
    writingDirection: 'rtl',
  },
  chipTxtActive: {
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
  },
  avatarGrid: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 8,
  },
  avatarTile: {
    flex: 1,
    backgroundColor: INTRO_THEME.creamBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  avatarTileSelected: {
    backgroundColor: INTRO_THEME.sage,
    borderColor: INTRO_THEME.sage,
  },
  avatarLabel: {
    fontSize: 11,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    writingDirection: 'rtl',
  },
  avatarLabelSelected: {
    color: INTRO_THEME.surface,
  },
  errorTxt: {
    fontSize: 12,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.terracotta,
    marginBottom: 8,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  primaryBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: INTRO_THEME.terracotta,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtn: {
    height: 54,
    borderRadius: 16,
    backgroundColor: INTRO_THEME.sage,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnTxt: {
    fontSize: 15,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
    writingDirection: 'rtl',
  },
});