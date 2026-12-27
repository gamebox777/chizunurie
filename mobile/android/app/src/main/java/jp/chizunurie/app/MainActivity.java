package jp.chizunurie.app;

import android.os.Bundle;
import android.view.View;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // 自作プラグインは super.onCreate（ブリッジ初期化）より前に登録する必要がある。
        registerPlugin(UnityAdsPlugin.class);
        super.onCreate(savedInstanceState);
        applySystemBarPadding();
    }

    /**
     * ステータスバー・ナビゲーションバー・カメラの切り欠きの分だけ、画面全体の枠に余白を付ける。
     * API 36 を対象にすると、Android 16 では端まで広がる表示を断れない。これが無いとサイトの
     * ヘッダーとフッターバナーがバーの下に潜る。Android 14 以前は OS が先に余白を取るので 0 になる。
     */
    private void applySystemBarPadding() {
        View content = findViewById(android.R.id.content);
        content.setBackgroundColor(ContextCompat.getColor(this, com.getcapacitor.android.R.color.colorPrimaryDark));
        ViewCompat.setOnApplyWindowInsetsListener(content, (v, windowInsets) -> {
            Insets bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            // 端まで広がる画面では、キーボードの分も自分で空けないと入力欄が隠れる。
            Insets ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            return WindowInsetsCompat.CONSUMED;
        });
    }
}
