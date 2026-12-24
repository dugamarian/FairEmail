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
import android.content.SharedPreferences;
import android.content.res.Resources;
import android.content.res.TypedArray;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.InsetDrawable;
import android.util.AttributeSet;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.cardview.widget.CardView;
import androidx.preference.PreferenceManager;

public class ViewCardOptional extends CardView {
    private boolean cards;
    private boolean compact;
    private int padding;
    private int margin;
    private int margin_side;
    private int content;
    private boolean fill = false;
    private boolean plain = false;
    private Integer color = null;

    public ViewCardOptional(@NonNull Context context) {
        super(context);
        init(context);
    }

    public ViewCardOptional(@NonNull Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init(context);
        init(context, attrs);
    }

    public ViewCardOptional(@NonNull Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init(context);
        init(context, attrs);
    }

    private void init(Context context) {
        SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(context);
        cards = prefs.getBoolean("cards", true);
        compact = prefs.getBoolean("compact", false);
        padding = prefs.getInt("view_padding", compact || !cards ? 0 : 1);

        // Vertical margin / horizontal margin / content padding
        margin = Helper.dp2pixels(context, cards ? padding + 1 : 0);
        margin_side = Helper.dp2pixels(context, cards ? 8 : 0);
        content = Helper.dp2pixels(context, cards ? (padding + 1) * 4 : padding * 3);

        Resources res = context.getResources();
        setRadius(cards ? res.getDimension(R.dimen.message_corner_radius) : 0);
        setClipToOutline(cards);
        setCardElevation(0);
        setCardBackgroundColor(Color.TRANSPARENT);
    }

    private void init(Context context, AttributeSet attrs) {
        TypedArray a = context.obtainStyledAttributes(attrs, R.styleable.ViewCardOptional);
        fill = a.getBoolean(R.styleable.ViewCardOptional_fillContent, false);
        plain = a.getBoolean(R.styleable.ViewCardOptional_plain, false);
        a.recycle();

        if (plain) {
            // Edge to edge, without a container
            cards = false;
            margin = 0;
            margin_side = 0;
            content = 0;
            setRadius(0);
            setClipToOutline(false);
            super.setCardBackgroundColor(Color.TRANSPARENT);
        }
    }

    Drawable getOutline(int color) {
        // Background of the parent view to show an outline around the card
        Resources res = getResources();
        int dp2 = Helper.dp2pixels(getContext(), 2);
        GradientDrawable outline = new GradientDrawable();
        outline.setColor(color);
        outline.setCornerRadius(res.getDimension(R.dimen.message_corner_radius) + dp2);
        return new InsetDrawable(outline,
                Math.max(0, margin_side - dp2), Math.max(0, margin - dp2),
                Math.max(0, margin_side - dp2), Math.max(0, margin - dp2));
    }

    @Override
    protected void onAttachedToWindow() {
        if (cards) {
            ViewGroup.MarginLayoutParams lparam = (ViewGroup.MarginLayoutParams) getLayoutParams();
            lparam.setMargins(margin_side, margin, margin_side, margin);
            setLayoutParams(lparam);
        }

        if (fill && getChildCount() > 0) // For the state colors to fill the card
            getChildAt(0).setPadding(content, content, content, content);
        else
            setContentPadding(content, content, content, content);

        super.onAttachedToWindow();
    }

    @Override
    public void setCardBackgroundColor(int color) {
        if (this.color == null || this.color != color) {
            this.color = color;

            SharedPreferences prefs = PreferenceManager.getDefaultSharedPreferences(getContext());
            boolean cards = (!plain && prefs.getBoolean("cards", true));
            if (cards && color == Color.TRANSPARENT)
                color = Helper.resolveColor(getContext(), R.attr.colorCardBackground);

            super.setCardBackgroundColor(color);
        }
    }
}
