package com.company.phoneinstallment.ui

import android.content.Context
import android.graphics.Typeface
import android.view.ViewGroup
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import com.company.phoneinstallment.R
import com.google.android.material.button.MaterialButton

internal fun baseContainer(context: Context): LinearLayout =
    LinearLayout(context).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(48, 56, 48, 48)
        setBackgroundColor(ContextCompat.getColor(context, R.color.surface))
        layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
    }

internal fun heading(context: Context, text: String): TextView =
    TextView(context).apply {
        this.text = text
        textSize = 28f
        typeface = Typeface.DEFAULT_BOLD
        setTextColor(ContextCompat.getColor(context, R.color.text_primary))
        setPadding(0, 0, 0, 16)
    }

internal fun body(context: Context, text: String): TextView =
    TextView(context).apply {
        this.text = text
        textSize = 16f
        setTextColor(ContextCompat.getColor(context, R.color.text_secondary))
        setPadding(0, 0, 0, 18)
    }

internal fun field(context: Context, hint: String): EditText =
    EditText(context).apply {
        this.hint = hint
        singleLine = true
        textSize = 16f
        setPadding(0, 16, 0, 16)
    }

internal fun primaryButton(context: Context, text: String): MaterialButton =
    MaterialButton(context).apply {
        this.text = text
        textSize = 15f
        insetTop = 8
        insetBottom = 8
    }
