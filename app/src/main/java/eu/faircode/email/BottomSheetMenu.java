package eu.faircode.email;

/*
    This file is part of FairEmail.

    FairEmail is free software: you can redistribute it and/or modify
    it under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    FairEmail is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU General Public License for more details.

    You should have received a copy of the GNU General Public License
    along with FairEmail.  If not, see <http://www.gnu.org/licenses/>.

    Copyright 2018-2026 by Marcel Bokhorst (M66B)
*/

import android.content.Context;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.LifecycleOwner;

import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

// https://m3.material.io/components/bottom-sheets/
class BottomSheetMenu {
    private final LifecycleOwner owner;
    private final BottomSheetDialog dialog;
    private final LayoutInflater inflater;
    private final ViewGroup llTiles;
    private final ViewGroup llGroups;
    private ViewGroup group = null;

    BottomSheetMenu(Context context, LifecycleOwner owner, CharSequence title) {
        this.owner = owner;
        this.dialog = new BottomSheetDialog(context);
        this.inflater = LayoutInflater.from(dialog.getContext());

        View view = inflater.inflate(R.layout.dialog_sheet, null);
        TextView tvTitle = view.findViewById(R.id.tvTitle);
        this.llTiles = view.findViewById(R.id.llTiles);
        this.llGroups = view.findViewById(R.id.llGroups);

        tvTitle.setText(title);
        tvTitle.setVisibility(TextUtils.isEmpty(title) ? View.GONE : View.VISIBLE);
        llTiles.setVisibility(View.GONE);

        dialog.setContentView(view);
        dialog.getBehavior().setSkipCollapsed(true);
        dialog.getBehavior().setState(BottomSheetBehavior.STATE_EXPANDED);
    }

    // The most used actions: large and next to each other
    BottomSheetMenu addTile(int icon, int title, boolean enabled, Runnable action) {
        View view = inflater.inflate(R.layout.item_sheet_tile, llTiles, false);
        bind(view, icon, title, enabled, action);
        llTiles.addView(view);
        llTiles.setVisibility(View.VISIBLE);
        return this;
    }

    BottomSheetMenu addItem(int icon, int title, Runnable action) {
        if (group == null) {
            group = (ViewGroup) inflater.inflate(R.layout.item_sheet_group, llGroups, false);
            llGroups.addView(group);
        }

        View view = inflater.inflate(R.layout.item_sheet_action, group, false);
        view.findViewById(R.id.vSeparator).setVisibility(group.getChildCount() == 0 ? View.GONE : View.VISIBLE);
        bind(view, icon, title, true, action);
        group.addView(view);
        return this;
    }

    BottomSheetMenu nextGroup() {
        group = null;
        return this;
    }

    private void bind(View view, int icon, int title, boolean enabled, Runnable action) {
        ImageView ivIcon = view.findViewById(R.id.ivIcon);
        TextView tvTitle = view.findViewById(R.id.tvTitle);
        ivIcon.setImageResource(icon);
        tvTitle.setText(title);
        view.setEnabled(enabled);
        view.setAlpha(enabled ? 1.0f : Helper.LOW_LIGHT);
        view.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                dialog.dismiss();
                try {
                    action.run();
                } catch (Throwable ex) {
                    Log.e(ex);
                }
            }
        });
    }

    void show() {
        DefaultLifecycleObserver observer = new DefaultLifecycleObserver() {
            @Override
            public void onDestroy(@NonNull LifecycleOwner owner) {
                dialog.dismiss();
            }
        };
        owner.getLifecycle().addObserver(observer);
        dialog.setOnDismissListener(d -> owner.getLifecycle().removeObserver(observer));

        try {
            dialog.show();
        } catch (Throwable ex) {
            Log.e(ex);
        }
    }
}
