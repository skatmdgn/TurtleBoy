using UnityEngine;
using UnityEngine.UI;

public class NewKeyAxisPlCon : MonoBehaviour
{
    private Font ogFont;
    private Font userFont;
    private Text txt;
    public Button[] allBt;
    public OpSoundManager sm;

    private Color gray = new Color(124 / 255f, 124 / 255f, 124 / 255f);
    private Color white = new Color(252 / 255f, 252 / 255f, 252 / 255f);

    private void Start()
    {
        ogFont = Resources.Load<Font>("Fonts/BarcadeBrawlRegular-plYD");

        txt = transform.GetChild(0).GetComponent<Text>();
        DefaultTxt();
        CngTxt();

        Setting.set.DefaultTxt += DefaultTxt;
        Setting.set.CngTxt += CngTxt;

        enabled = false;
    }

    private void OnGUI()
    {
        if (enabled)
        {
            if (Event.current.isKey)
                SetKeyCode(Event.current.keyCode);
            else if (Event.current.isMouse)
                SetKeyCode((KeyCode)((int)KeyCode.Mouse0 + Event.current.button));
        }
    }

    private void SetKeyCode(KeyCode key)
    {
        enabled = false;

        if (Setting.set.AlreadyKey(key))
            Setting.set.OverlapKey(key, Setting.set.axis[Setting.set.GetAxisIndexName(name)].plKey);

        Setting.set.axis[Setting.set.GetAxisIndexName(name)].plKey = key;
        Setting.set.SaveAxisSetting();
        Setting.set.SaveKeySetting();

        SetTxt();
        SetButton(true, white);
        sm.PlayClk();
    }

    private void SetButton(bool b, Color col)
    {
        allBt[0].interactable = b;
        for (int i = 1; i < allBt.Length; ++i)
        {
            allBt[i].interactable = b;
            allBt[i].transform.GetChild(0).GetComponent<Text>().color = col;
        }
    }

    public void CngKey()
    {
        SetButton(false, gray);

        if (Setting.set.um.lang != "en")
            txt.font = userFont;

        txt.text = Setting.set.FindTxt("press");
        enabled = true;
    }

    private void DefaultTxt()
    {
        txt.text = Setting.set.axis[Setting.set.GetAxisIndexName(name)].plKey.ToString();
    }

    private void CngTxt()
    {
        if (Setting.set.um.lang != "en")
            userFont = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
    }

    private void SetTxt()
    {
        if (Setting.set.um.lang != "en")
            txt.font = ogFont;

        DefaultTxt();

        allBt[1].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(name)].miKey.ToString();
        allBt[2].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[2].name)].plKey.ToString();
        allBt[3].transform.GetChild(0).GetComponent<Text>().text = Setting.set.axis[Setting.set.GetAxisIndexName(allBt[2].name)].miKey.ToString();
        allBt[4].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[4].name)].key.ToString();
        allBt[5].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[5].name)].key.ToString();
        allBt[6].transform.GetChild(0).GetComponent<Text>().text = Setting.set.key[Setting.set.GetKeyIndexName(allBt[6].name)].key.ToString();
    }

    public void PlayCursor()
    {
        if (allBt[0].interactable)
            sm.PlayCursor();
    }
}
