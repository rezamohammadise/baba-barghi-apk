// src/components/FamilyProfilesPanel.tsx
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AvatarOptionKey, MemberSignInData } from './RoleAuthScreen';
import { INTRO_THEME } from './BabaBarghiIntro';

export interface FamilyMemberItem {
  id: string;
  displayName: string;
  avatarKey: AvatarOptionKey;
  simpleCode?: string;
  personalXp: number;
  personalGreenLeaves: number;
  isDemoData: boolean;
}

const toFa = (n: number | string) => {
  const digits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(n ?? '0').replace(/\d/g, (d) => digits[parseInt(d, 10)]);
};

interface Props {
  isParentView: boolean;
  homeTitle: string;
  activeMember: MemberSignInData;
  members: FamilyMemberItem[];
  familyTotalXp: number;
  familyTotalLeaves: number;
  onAddMember: (name: string, code: string) => void;
  onCompleteMemberAction: (memberId: string) => void;
}

export const FamilyProfilesPanel: React.FC<Props> = ({
  isParentView,
  homeTitle,
  activeMember,
  members,
  familyTotalXp,
  familyTotalLeaves,
  onAddMember,
  onCompleteMemberAction,
}) => {
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');

  const handleCreateMember = () => {
    const clean = newName.trim();
    if (!clean) return;
    onAddMember(clean, newCode.trim());
    setNewName('');
    setNewCode('');
  };

  const currentPersonal =
    members.find((m) => m.displayName === activeMember.displayName) || members[0];

  return (
    <View style={styles.wrap}>
      {/* کارت خلاصه امتیاز خانواده (جدا از امتیاز شخصی اعضا) */}
      <View style={styles.card}>
        <Text style={styles.heading}>خانواده: {homeTitle || 'خانه ما'}</Text>
        <Text style={styles.subLine}>
          امتیاز کل خانواده: {toFa(familyTotalXp)} XP • {toFa(familyTotalLeaves)} برگ سبز
        </Text>
      </View>

      {isParentView ? (
        <>
          {/* افزودن عضو جدید توسط سرپرست */}
          <View style={styles.card}>
            <Text style={styles.heading}>مدیریت اعضای خانواده</Text>
            <Text style={styles.label}>نام یا لقب عضو جدید (کودک/نوجوان)</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: سارا"
              placeholderTextColor={INTRO_THEME.muted}
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.label}>کد ساده ورود (اختیاری)</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: 102"
              placeholderTextColor={INTRO_THEME.muted}
              value={newCode}
              onChangeText={setNewCode}
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateMember}>
              <Ionicons name="person-add-outline" size={20} color={INTRO_THEME.surface} />
              <Text style={styles.btnTxt}>افزودن عضو جدید</Text>
            </TouchableOpacity>
          </View>

          {/* لیست پروفایل‌های مستقل اعضا */}
          <View style={styles.card}>
            <Text style={styles.heading}>پروفایل شخصی اعضا</Text>
            {members.map((mem) => (
              <View key={mem.id} style={styles.memberRow}>
                <View style={styles.avatarBadge}>
                  <Ionicons name="happy-outline" size={20} color={INTRO_THEME.sage} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>
                    {mem.displayName} {mem.isDemoData ? '(نمونه نمایشی)' : ''}
                  </Text>
                  <Text style={styles.memberStats}>
                    شخصی: {toFa(mem.personalXp)} XP • {toFa(mem.personalGreenLeaves)} برگ سبز
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.smallSageBtn}
                  onPress={() => onCompleteMemberAction(mem.id)}
                >
                  <Text style={styles.smallSageTxt}>ثبت اقدام</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </>
      ) : (
        currentPersonal && (
          <View style={styles.card}>
            <Text style={styles.heading}>پروفایل شخصی: {currentPersonal.displayName}</Text>
            <Text style={styles.subLine}>
              امتیاز شخصی من: {toFa(currentPersonal.personalXp)} XP
            </Text>
            <Text style={styles.subLine}>
              برگ سبز شخصی من: {toFa(currentPersonal.personalGreenLeaves)} برگ سبز
            </Text>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => onCompleteMemberAction(currentPersonal.id)}
            >
              <Ionicons name="checkmark-circle-outline" size={20} color={INTRO_THEME.surface} />
              <Text style={styles.btnTxt}>ثبت مأموریت امروز من</Text>
            </TouchableOpacity>
          </View>
        )
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  card: {
    backgroundColor: INTRO_THEME.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: INTRO_THEME.softLine,
    padding: 16,
  },
  heading: {
    fontSize: 15,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  subLine: {
    fontSize: 13,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.muted,
    marginTop: 6,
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
    height: 46,
    fontSize: 14,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  primaryBtn: {
    marginTop: 14,
    height: 50,
    borderRadius: 16,
    backgroundColor: INTRO_THEME.terracotta,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtn: {
    marginTop: 14,
    height: 50,
    borderRadius: 16,
    backgroundColor: INTRO_THEME.sage,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnTxt: {
    fontSize: 14,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
    writingDirection: 'rtl',
  },
  memberRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    backgroundColor: INTRO_THEME.creamBg,
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
  avatarBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: INTRO_THEME.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberName: {
    fontSize: 13,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  memberStats: {
    fontSize: 11,
    fontFamily: 'Vazirmatn_400Regular',
    color: INTRO_THEME.muted,
    marginTop: 2,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  smallSageBtn: {
    backgroundColor: INTRO_THEME.sage,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  smallSageTxt: {
    fontSize: 12,
    fontFamily: 'Vazirmatn_700Bold',
    color: INTRO_THEME.surface,
  },
});